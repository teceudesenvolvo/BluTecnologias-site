import { collection, getDocs, query, where } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { db, functions } from '../../../services/firebase';
import type { FiscalAuxiliary, FiscalDocument, FiscalDocumentInput } from '../domain/fiscalDocumentTypes';
import type { FiscalContext, FiscalDocumentRepository } from '../repositories/fiscalDocumentRepository';

const docs = async <T,>(name: string, companyId: string) => {
  const snapshot = await getDocs(query(collection(db, name), where('companyId', '==', companyId)));
  return snapshot.docs.map(item => ({ id: item.id, ...item.data() } as T));
};

const legacy = (clients: any[], companyId: string): FiscalDocument[] => clients.flatMap(client =>
  (client.invoices || []).filter(Boolean).map((invoice: any, index: number) => {
    const gross = Math.round(Number(invoice.amount || invoice.value || 0) * 100);
    const rawDate = typeof invoice.date === 'string' ? invoice.date : invoice.month ? `${invoice.month}-01` : new Date().toISOString();
    const issueDate = rawDate.slice(0, 10);
    return {
      id: `legacy:${client.id}:${invoice.id || index}`, companyId, number: String(invoice.number || invoice.id || `LEG-${index + 1}`),
      series: String(invoice.series || ''), accessKey: String(invoice.accessKey || ''), type: 'issued',
      status: invoice.status === 'cancelled' ? 'cancelled' : invoice.status === 'received' ? 'received' : 'issued',
      issuerName: invoice.issuerName || '', recipientName: client.razaoSocial || client.name || '', recipientDocument: client.cnpj || '',
      organizationId: client.id, organizationName: client.razaoSocial || client.name || '', issueDate, competence: issueDate.slice(0, 7),
      grossAmountCents: gross, discountCents: 0, taxAmountCents: 0, withholdingAmountCents: 0, netAmountCents: gross,
      description: invoice.description || 'Nota fiscal', pdfUrl: invoice.fileUrl || '', receiptUrls: [], createdAt: issueDate, updatedAt: issueDate,
      createdBy: '', updatedBy: '', version: 1, legacyClientId: client.id,
    } as FiscalDocument;
  })
);

export class FirebaseFiscalDocumentAdapter implements FiscalDocumentRepository {
  async list(context: FiscalContext) {
    // Notas novas não devem desaparecer porque uma consulta antiga de clientes
    // falhou (por exemplo, documento legado sem companyId ou permissão parcial).
    const [currentResult, clientsResult] = await Promise.allSettled([
      docs<FiscalDocument>('fiscalDocuments', context.companyId),
      docs<any>('clients', context.companyId),
    ]);
    if (currentResult.status === 'rejected' && clientsResult.status === 'rejected') {
      throw currentResult.reason;
    }
    const current = currentResult.status === 'fulfilled' ? currentResult.value : [];
    const clients = clientsResult.status === 'fulfilled' ? clientsResult.value : [];
    return [...current, ...legacy(clients, context.companyId)].sort((a, b) => b.issueDate.localeCompare(a.issueDate));
  }
  async auxiliary(context: FiscalContext): Promise<FiscalAuxiliary> {
    const names = ['clients', 'contracts', 'collections', 'projects', 'costCenters'];
    const results = await Promise.allSettled(names.map(name => docs<any>(name, context.companyId)));
    return Object.fromEntries(names.map((name, index) => [name === 'costCenters' ? 'centers' : name, results[index].status === 'fulfilled' ? results[index].value : []])) as FiscalAuxiliary;
  }
  async resolveDocumentUrl(url: string) {
    if (!url) return '';
    try {
      const parsed = new URL(url);
      const encodedPath = parsed.pathname.match(/\/o\/([^/]+)/)?.[1];
      if (parsed.hostname !== 'firebasestorage.googleapis.com' || !encodedPath) return url;
      const { getDownloadURL, ref, storage } = await import('firebase/storage');
      return await getDownloadURL(ref(storage, decodeURIComponent(encodedPath)));
    } catch {
      return url;
    }
  }
  async save(_context: FiscalContext, value: FiscalDocumentInput, id?: string) {
    const result = await httpsCallable(functions, 'mutateFiscalDocument')({ action: id ? 'update' : 'create', id, value, idempotencyKey: crypto.randomUUID() });
    return String((result.data as any).id);
  }
  async command(_context: FiscalContext, id: string, action: 'cancel' | 'replace' | 'send', value?: Record<string, unknown>) {
    await httpsCallable(functions, 'commandFiscalDocument')({ id, action, ...value, idempotencyKey: crypto.randomUUID() });
  }
}
