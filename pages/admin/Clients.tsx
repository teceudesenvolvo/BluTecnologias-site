import React, { useEffect, useState } from 'react';
import { Users, UserPlus, Mail, MapPin, Calendar, Loader2, CheckCircle, X, Phone, Plus, FileText, Trash2, Download, Edit2, Save, Upload, Settings, DollarSign, FileBarChart, TrendingUp, Paperclip, Send, FileCheck, Search, Building2 } from 'lucide-react';
import { auth, contactService, clientService, prospectService, certificateService, storageService, financialService, ContactLead, Prospect, ProspectFile, Certificate, ClientInvoice, FinancialSettings, Company } from '../../services/firebase';
import { companySettingsService, financialSettingsService } from '../../services/firestoreSettingsService';
import { initialSoftwares } from '../../services/mockData';
import { lookupCnpjData } from '../../services/cnpjLookup';
import { ProspectsMap } from './ProspectsMap';

export const Clients: React.FC = () => {
  const [contacts, setContacts] = useState<ContactLead[]>([]);
  const [prospects, setProspects] = useState<Prospect[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'active' | 'prospecting' | 'prospecting-map'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'lead' | 'active'>('all');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'pncp' | 'manual'>('all');
  const [prospectTypeFilter, setProspectTypeFilter] = useState<'all' | 'camara' | 'prefeitura' | 'secretaria' | 'empresa'>('all');
  const [stateFilter, setStateFilter] = useState('');
  const [selectedProspectIds, setSelectedProspectIds] = useState<string[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isProspectModalOpen, setIsProspectModalOpen] = useState(false);
  const [editingProspect, setEditingProspect] = useState<Prospect | null>(null);
  const [managingClient, setManagingClient] = useState<ContactLead | null>(null);
  const [manageTab, setManageTab] = useState<'contracts' | 'adjustments' | 'invoices' | 'proposals' | 'reports' | 'billing'>('contracts');
  const [saving, setSaving] = useState(false);
  const [cnpjLoading, setCnpjLoading] = useState(false);
  const [editingClient, setEditingClient] = useState<ContactLead | null>(null);
  const [convertingProspect, setConvertingProspect] = useState<Prospect | null>(null);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [myCompanies, setMyCompanies] = useState<Company[]>([]);
  const [financialSettings, setFinancialSettings] = useState<FinancialSettings | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    razaoSocial: '',
    cnpj: '',
    inscricaoMunicipal: '',
    role: '',
    email: '',
    phone: '',
    city: '',
    state: '',
    address: '',
    cep: '',
    complement: '',
    financialContact: '',
    solution: '',
    contractedServices: [] as string[],
    message: ''
  });

  const [prospectFormData, setProspectFormData] = useState<any>({
    cnpj: '',
    razaoSocial: '',
    municipio: '',
    estado: '',
    tipoOrgao: 'camara',
    sessaoOrdinaria: '',
    endereco: '',
    presidente: '',
    contato: '',
    email: '',
    phone: '',
    cep: '',
    files: [],
    visited: false,
    visitDate: '',
    notes: ''
  });

  const [billingForm, setBillingForm] = useState({
    value: '',
    title: '',
    bankAccount: '',
    pixKey: '',
    invoiceFile: '',
    reportFile: '',
    selectedCertificates: [] as string[],
    extraAttachments: [] as { name: string; dataUrl: string }[],
    emailText: '',
    solutionSelect: '',
    senderCompany: ''
  });

  // State for sub-items forms
  const [subItemForm, setSubItemForm] = useState<any>({});

  const resetSubItemForm = (tab: typeof manageTab = manageTab) => {
    setSubItemForm(tab === 'contracts' ? { startDate: new Date().toISOString().slice(0, 10), endDate: new Date().toISOString().slice(0, 10) } : {});
  };

  const prospectTypeLabel = (type: string) => {
    switch (type) {
      case 'camara':
        return 'Câmara Municipal';
      case 'prefeitura':
        return 'Prefeitura';
      case 'secretaria':
        return 'Secretaria Municipal';
      case 'empresa':
        return 'Empresa';
      default:
        return 'Prospecto';
    }
  };

  const prospectRoleLabel = (type: string) => {
    switch (type) {
      case 'camara':
        return 'Presidente';
      case 'prefeitura':
        return 'Prefeito(a)';
      case 'secretaria':
        return 'Secretário(a)';
      case 'empresa':
        return 'Responsável Comercial';
      default:
        return 'Responsável';
    }
  };

  const openWhatsApp = (phone?: string) => {
    const digits = (phone || '').replace(/\D/g, '');
    if (!digits) return;
    const normalized = digits.length === 11 || digits.length === 10 ? `55${digits}` : digits;
    window.open(`https://wa.me/${normalized}`, '_blank', 'noopener,noreferrer');
  };

  const toggleProspectSelection = (id: string) => {
    setSelectedProspectIds((current) =>
      current.includes(id)
        ? current.filter((prospectId) => prospectId !== id)
        : [...current, id]
    );
  };

  const clearProspectSelection = () => setSelectedProspectIds([]);

  const deleteSelectedProspects = async () => {
    if (!selectedProspectIds.length) return;
    const count = selectedProspectIds.length;
    const label = count === 1 ? 'esta prospecção' : `${count} prospecções`;
    if (!confirm(`Deseja excluir ${label}? Esta ação não poderá ser desfeita.`)) return;

    setSaving(true);
    try {
      const results = await Promise.all(selectedProspectIds.map((id) => prospectService.delete(id)));
      if (results.some(Boolean)) {
        await loadProspects();
        clearProspectSelection();
      }
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    loadContacts();
    loadProspects();
    loadCertificates();
    loadFinancialSettings();
    loadMyCompanies();
  }, []);

  const loadContacts = async () => {
    setLoading(true);
    const data = await contactService.getAll();
    setContacts(data);
    setLoading(false);
  };

  const loadProspects = async () => {
    setLoading(true);
    const data = await prospectService.getAll();
    setProspects(data);
    setLoading(false);
  };

  const loadCertificates = async () => {
    const data = await certificateService.getAll();
    setCertificates(data);
  };

  const loadMyCompanies = async () => {
    try {
      setMyCompanies(await companySettingsService.getAll());
    } catch (error) {
      console.error('Erro ao carregar minhas empresas:', error);
    }
  };

  const loadFinancialSettings = async () => {
    try {
      setFinancialSettings(await financialSettingsService.get());
    } catch (error) {
      console.error('Erro ao carregar configurações financeiras:', error);
    }
  };

  const handleConvert = async (id: string) => {
    if (confirm('Deseja converter este Lead em Cliente Ativo?')) {
      const success = await clientService.updateStatus(id, 'active');
      if (success) loadContacts();
    }
  };

  const handleConvertProspect = (prospect: Prospect) => {
    setEditingClient(null);
    setConvertingProspect(prospect);
    setFormData({
      name: prospect.tipoOrgao === 'empresa' ? prospect.contato || prospect.presidente || '' : prospect.presidente || '',
      razaoSocial: prospect.tipoOrgao === 'empresa'
        ? prospect.razaoSocial || prospect.contato || 'Empresa'
        : `${prospect.tipoOrgao === 'camara' ? 'Câmara Municipal' : prospect.tipoOrgao === 'prefeitura' ? 'Prefeitura' : 'Secretaria'} de ${prospect.municipio}`,
      cnpj: prospect.cnpj || '',
      inscricaoMunicipal: '',
      role: prospectRoleLabel(prospect.tipoOrgao),
      email: prospect.email || '',
      phone: prospect.phone || '',
      city: prospect.tipoOrgao === 'empresa' ? prospect.municipio || '' : prospect.municipio,
      state: prospect.estado,
      address: prospect.endereco || '',
      cep: prospect.cep || '',
      complement: '',
      financialContact: '',
      solution: '',
      contractedServices: [],
      message: `Convertido de Prospecção técnica. ${prospect.tipoOrgao === 'empresa' ? 'Prospecto do tipo empresa.' : ''}`.trim()
    });
    setIsModalOpen(true);
  };

  const handleCreateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...formData, solution: formData.contractedServices.join(', '), status: 'active', userId: auth.currentUser?.uid };
      let success = false;
      if (editingClient) {
        success = await clientService.update(editingClient.id, payload);
      } else if (convertingProspect) {
        success = await clientService.promoteProspect(convertingProspect, payload);
      } else {
        success = await clientService.create(payload);
      }

      if (success) {
        setIsModalOpen(false);
        setFormData({
          name: '',
          razaoSocial: '',
          cnpj: '',
          inscricaoMunicipal: '',
          role: '',
          email: '',
          phone: '',
          city: '',
          state: '',
          address: '',
          cep: '',
          complement: '',
          financialContact: '',
          solution: '',
          message: ''
        });
        setEditingClient(null);
        setConvertingProspect(null);
        await Promise.all([loadContacts(), loadProspects()]);
      }
    } catch (error: any) {
      alert(error?.message || 'Já existe um cadastro com os mesmos dados.');
    } finally {
      setSaving(false);
    }
  };

  const applyCnpjDataToClientForm = async () => {
    try {
      setCnpjLoading(true);
      const data = await lookupCnpjData(formData.cnpj);
      setFormData((current) => ({
        ...current,
        cnpj: data.cnpj,
        razaoSocial: data.razaoSocial || current.razaoSocial,
        email: data.email || current.email,
        phone: data.phone || current.phone,
        city: data.city || current.city,
        state: data.state || current.state,
        address: data.address || current.address,
        cep: data.cep || current.cep,
        complement: data.complement || current.complement,
      }));
    } catch (error: any) {
      alert(error?.message || 'Não foi possível buscar os dados do CNPJ.');
    } finally {
      setCnpjLoading(false);
    }
  };

  const applyCnpjDataToProspectForm = async () => {
    try {
      setCnpjLoading(true);
      const data = await lookupCnpjData(prospectFormData.cnpj);
      setProspectFormData((current: any) => ({
        ...current,
        cnpj: data.cnpj,
        razaoSocial: data.razaoSocial || current.razaoSocial,
        email: data.email || current.email,
        phone: data.phone || current.phone,
        municipio: data.city || current.municipio,
        estado: data.state || current.estado,
        endereco: data.address || current.endereco,
        cep: data.cep || current.cep,
      }));
    } catch (error: any) {
      alert(error?.message || 'Não foi possível buscar os dados do CNPJ.');
    } finally {
      setCnpjLoading(false);
    }
  };

  const handleDeleteClient = async (id: string) => {
    if (confirm('Tem certeza que deseja excluir este cliente? Esta ação não pode ser desfeita.')) {
      const success = await clientService.delete(id);
      if (success) loadContacts();
    }
  };

  const handleProspectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const uploadedFiles = [];
      for (const file of prospectFormData.files) {
        if (file.base64.startsWith('data:')) {
          const path = `prospects/${Date.now()}_${file.name}`;
          const url = await storageService.uploadBase64(file.base64, path);
          if (url) uploadedFiles.push({ name: file.name, base64: url });
        } else {
          uploadedFiles.push(file);
        }
      }

      const payload = { ...prospectFormData, files: uploadedFiles, userId: auth.currentUser?.uid };
      let success = false;
      if (editingProspect) {
        success = await prospectService.update(editingProspect.id, payload);
      } else {
        success = await prospectService.create(payload);
      }

      if (success) {
        setIsProspectModalOpen(false);
        setEditingProspect(null);
        loadProspects();
      }
    } catch (error: any) {
      alert(error?.message || 'Já existe uma prospecção com os mesmos dados.');
    } finally {
      setSaving(false);
    }
  };

  const handleProspectFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      const promises = files.map(file => {
        return new Promise<{ name: string, base64: string }>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve({ name: file.name, base64: reader.result as string });
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      });

      Promise.all(promises).then(newFiles => {
        setProspectFormData(prev => ({ ...prev, files: [...prev.files, ...newFiles] }));
      });
    } 
  };

  const removeProspectFile = (index: number) => {
    setProspectFormData(prev => ({ ...prev, files: prev.files.filter((_, i) => i !== index) }));
  };

  const openProspectModal = (prospect?: Prospect) => {
    if (prospect) {
      setEditingProspect(prospect);
      setProspectFormData({
        cnpj: prospect.cnpj || '',
        razaoSocial: prospect.razaoSocial || '',
        municipio: prospect.municipio,
        estado: prospect.estado,
        tipoOrgao: prospect.tipoOrgao || 'camara',
        sessaoOrdinaria: prospect.sessaoOrdinaria,
        endereco: prospect.endereco,
        presidente: prospect.presidente,
        contato: prospect.contato || '',
        email: prospect.email || '',
        phone: prospect.phone || '',
        cep: prospect.cep || '',
        files: prospect.files || [],
        visited: prospect.visited || false,
        visitDate: (prospect as any).visitDate || '',
        notes: prospect.notes || ''
      });
    } else {
      setEditingProspect(null);
      setProspectFormData({
        cnpj: '',
        razaoSocial: '',
        municipio: '',
        estado: '',
        tipoOrgao: 'camara',
        sessaoOrdinaria: '',
        endereco: '',
        presidente: '',
        contato: '',
        email: '',
        phone: '',
        cep: '',
        files: [],
        visited: false,
        visitDate: '',
        notes: ''
      });
    }
    setIsProspectModalOpen(true);
  };

  const handleAddSubItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!managingClient) return;
    setSaving(true);

    const type = manageTab;
    const currentList = managingClient[type] || [];
    
    let finalFileUrl = subItemForm.fileUrl;
    if (finalFileUrl && finalFileUrl.startsWith('data:')) {
      const path = `client_docs/${managingClient.id}/${Date.now()}_doc.pdf`;
      const url = await storageService.uploadBase64(finalFileUrl, path);
      if (url) finalFileUrl = url;
    }

    const newItem = {
      ...subItemForm,
      fileUrl: finalFileUrl,
      id: Date.now().toString(),
      userId: auth.currentUser?.uid,
      ...(type === 'contracts' ? { source: 'manual', importedAt: new Date().toISOString() } : {}),
    };
    const newList = [...currentList, newItem];

    const success = await clientService.update(managingClient.id, { [type]: newList });
    
    if (success) {
      const updatedClient = { ...managingClient, [type]: newList };
      setManagingClient(updatedClient);
      setContacts(prev => prev.map(c => c.id === updatedClient.id ? updatedClient : c));
      resetSubItemForm(type);
    }
    setSaving(false);
  };

  const handleSendBilling = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!managingClient) return;
    setSaving(true);

    try {
      // Upload Nota Fiscal para o Storage se for Base64
      let finalInvoiceUrl = billingForm.invoiceFile;
      if (finalInvoiceUrl && finalInvoiceUrl.startsWith('data:')) {
        const base64 = finalInvoiceUrl.split(',')[1];
        const path = `invoices/${managingClient.id}/${Date.now()}_invoice.pdf`;
        const url = await storageService.uploadBase64(base64, path);
        if (url) finalInvoiceUrl = url;
      }

      // Upload Relatório para o Storage se for Base64
      let finalReportUrl = billingForm.reportFile;
      if (finalReportUrl && finalReportUrl.startsWith('data:')) {
        const base64 = finalReportUrl.split(',')[1];
        const path = `reports/${managingClient.id}/${Date.now()}_report.pdf`;
        const url = await storageService.uploadBase64(base64, path);
        if (url) finalReportUrl = url;
      }

    // Prepare invoice object
    const newInvoice: any = {
      id: Date.now().toString(),
      month: new Date().toLocaleString('default', { month: 'long', year: 'numeric' }),
      amount: Number(billingForm.value),
      status: 'sent',
      fileUrl: finalInvoiceUrl,
      date: new Date().toISOString(),
      userId: auth.currentUser?.uid
    };

    // Prepare cobranca object (full history)
    const newCobranca: any = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      ...Object.fromEntries(Object.entries(billingForm).filter(([key]) => key !== 'extraAttachments')),
      extraAttachmentNames: billingForm.extraAttachments.map(file => file.name),
      invoiceFile: finalInvoiceUrl,
      reportFile: finalReportUrl,
      status: 'sent',
      userId: auth.currentUser?.uid
    };

      // If the user selected certificate IDs, fetch their file URLs and
      // convert to data URLs so they can be attached to the email.
      let certificateFiles: { filename: string; fileUrl: string; name: string }[] = [];
      let selectedCertificatesDetails: { name: string; issueDate: string; expiryDate: string; }[] = [];
      if (billingForm.selectedCertificates && billingForm.selectedCertificates.length > 0) {
        const selectedCerts = certificates.filter(c => billingForm.selectedCertificates.includes(c.id));
        console.log('Certidões selecionadas para envio:', selectedCerts);
        selectedCertificatesDetails = selectedCerts.map(cert => ({
          name: cert.name,
          issueDate: new Date(cert.issueDate).toLocaleDateString('pt-BR', { timeZone: 'UTC' }),
          expiryDate: new Date(cert.expiryDate).toLocaleDateString('pt-BR', { timeZone: 'UTC' })
        }));

        const promises = selectedCerts.map(async cert => {
          if (cert.fileUrl) {
            const safeName = cert.name ? cert.name.replace(/[^a-z0-9\.\-\_]/gi, '_') : `cert_${cert.id}`;
            return { 
              filename: `${safeName}.pdf`, 
              fileUrl: cert.fileUrl,
              name: safeName
            };
          }
          return null;
        });

        const results = await Promise.all(promises);
        certificateFiles = results.filter((r): r is { filename: string; fileUrl: string; name: string } => r !== null);
        console.log('Certidões processadas e prontas para envio:', certificateFiles);
      }

      // Build payload including any certificateFiles
      const payload = { ...billingForm, invoiceFile: finalInvoiceUrl, reportFile: finalReportUrl, certificateFiles, selectedCertificatesDetails, userId: auth.currentUser?.uid };

      // First, attempt to send the billing email via Cloud Function
      const sent = await clientService.sendBilling(managingClient.id, payload);
      if (!sent) {
        throw new Error('Falha ao enviar o e-mail de cobrança.');
      }

      // Only persist the invoice if the email was sent
      const currentInvoices = managingClient.invoices || [];
      const newInvoicesList = [...currentInvoices, newInvoice];

      const currentCobrancas = managingClient.cobrancas || [];
      const newCobrancasList = [...currentCobrancas, newCobranca];

      const updates: any = { 
        invoices: newInvoicesList,
        cobrancas: newCobrancasList
      };
      let newReportsList = managingClient.reports || [];

      if (finalReportUrl) {
        const newReport = {
          id: Date.now().toString(),
          title: billingForm.title ? `Relatório - ${billingForm.title}` : 'Relatório',
          month: new Date().toISOString().slice(0, 7),
          fileUrl: finalReportUrl,
          date: new Date().toISOString(),
          userId: auth.currentUser?.uid
        };
        newReportsList = [...newReportsList, newReport];
        updates.reports = newReportsList;
      }

      const updated = await clientService.update(managingClient.id, updates);
      if (!updated) throw new Error('Falha ao salvar a cobrança no banco de dados.');

      // Comunica o envio da cobrança ao módulo financeiro criando uma entrada automática
      await financialService.add({
        description: `Faturamento: ${billingForm.title || 'Serviços'} - ${managingClient.razaoSocial}`,
        amount: Number(billingForm.value),
        type: 'income',
        date: new Date().toISOString().split('T')[0],
        company: billingForm.senderCompany
      });

      alert('Cobrança enviada com sucesso!');
      setManageTab('invoices');
      setManagingClient({ ...managingClient, invoices: newInvoicesList, reports: newReportsList, cobrancas: newCobrancasList });
    } catch (err: any) {
      console.error('Erro ao enviar cobrança:', err);
      alert(err?.message || 'Erro ao enviar cobrança. Tente novamente.');
    } finally {
      setSaving(false);
    }
  };

  const handleSendToFinancial = async (cobranca: any) => {
    if (!managingClient) return;
    if (confirm(`Deseja lançar esta cobrança ("${cobranca.title}") no módulo financeiro?`)) {
      const success = await financialService.add({
        description: `Faturamento: ${cobranca.title || 'Serviços'} - ${managingClient.razaoSocial}`,
        amount: Number(cobranca.value),
        type: 'income',
        date: cobranca.date ? cobranca.date.split('T')[0] : new Date().toISOString().split('T')[0],
        company: cobranca.senderCompany
      });
      if (success) {
        alert('Lançamento realizado com sucesso!');
      } else {
        alert('Erro ao realizar o lançamento.');
      }
    }
  };

  const openClientModal = (client?: ContactLead) => {
    if (client) {
      setEditingClient(client);
      setFormData({
        name: client.name,
        razaoSocial: client.razaoSocial || '',
        cnpj: client.cnpj || '',
        inscricaoMunicipal: client.inscricaoMunicipal || '',
        role: client.role,
        email: client.email,
        phone: client.phone,
        city: client.city,
        state: client.state || '',
        address: client.address || '',
        cep: client.cep || '',
        complement: client.complement || '',
        financialContact: client.financialContact || '',
        solution: client.solution,
        contractedServices: client.solution ? client.solution.split(',').map((item) => item.trim()).filter(Boolean) : [],
        message: client.message
      });
    } else {
      setEditingClient(null);
      setFormData({
        name: '',
        razaoSocial: '',
        cnpj: '',
        inscricaoMunicipal: '',
        role: '',
        email: '',
        phone: '',
        city: '',
        state: '',
        address: '',
        cep: '',
        complement: '',
        financialContact: '',
        solution: '',
        contractedServices: [],
        message: ''
      });
    }
    setIsModalOpen(true);
  };

  const handleFileToBase64 = (e: React.ChangeEvent<HTMLInputElement>, field: string = 'fileUrl') => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = () => setSubItemForm((prev: any) => ({ ...prev, [field]: reader.result as string }));
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const normalizedSearch = searchQuery.trim().toLowerCase();
  const filteredContacts = contacts.filter(contact => {
    const matchesView = filter === 'active' ? contact.status === 'active' : true;
    const matchesStatus = statusFilter === 'all' ? true : contact.status === statusFilter;
    const matchesSource = sourceFilter === 'all' ? true : (contact.source || 'manual') === sourceFilter;
    const matchesState = stateFilter ? contact.state?.toLowerCase() === stateFilter.trim().toLowerCase() : true;
    const searchable = [
      contact.name,
      contact.razaoSocial,
      contact.cnpj,
      contact.email,
      contact.phone,
      contact.city,
      contact.state,
      contact.solution,
      contact.role,
      contact.message,
      contact.financialContact,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    return matchesView && matchesStatus && matchesSource && matchesState && (
      !normalizedSearch || searchable.includes(normalizedSearch)
    );
  });

  const filteredProspects = prospects.filter(prospect => {
    const matchesType = prospectTypeFilter === 'all' ? true : prospect.tipoOrgao === prospectTypeFilter;
    const searchable = [
      prospect.razaoSocial,
      prospect.cnpj,
      prospect.municipio,
      prospect.estado,
      prospect.presidente,
      prospect.contato,
      prospect.email,
      prospect.phone,
      prospect.endereco,
      prospect.notes,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    return matchesType && (!normalizedSearch || searchable.includes(normalizedSearch));
  });

  return (
    <div className="bg-white rounded-[2rem] shadow-sm border border-slate-200 p-8 min-h-[600px] relative">
        <div className="flex justify-end mb-6 gap-4">
            {(filter === 'prospecting' || filter === 'prospecting-map') && (
              <button onClick={() => openProspectModal()} className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 shadow-md transition-all hover:-translate-y-0.5">
                <Plus size={18} /> Nova Prospecção
              </button>
            )}
            <button 
              onClick={() => openClientModal()}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 shadow-md transition-all hover:-translate-y-0.5"
            >
              <UserPlus size={18} /> {editingClient ? 'Editar Cliente' : 'Novo Cliente'}
            </button>
        </div>
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
          <h3 className="text-xl font-bold text-slate-700">Gestão de Clientes</h3>
          
          <div className="flex bg-slate-100 p-1 rounded-xl">
            
            <button 
              onClick={() => setFilter('active')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${filter === 'active' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Clientes Ativos
            </button>
            <button 
              onClick={() => setFilter('prospecting')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${filter === 'prospecting' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Prospecção
            </button>
            <button 
              onClick={() => setFilter('prospecting-map')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${filter === 'prospecting-map' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Mapa
            </button>
          </div>
        </div>

        <div className="mb-8 grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-4">
          <label className="relative md:col-span-2">
            <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por empresa, email, CNPJ, cidade..."
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition-colors focus:border-blue-500"
            />
          </label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition-colors focus:border-blue-500"
          >
            <option value="all">Todos os status</option>
            <option value="lead">Leads</option>
            <option value="active">Clientes</option>
          </select>
          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value as typeof sourceFilter)}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition-colors focus:border-blue-500"
          >
            <option value="all">Todas as origens</option>
            <option value="manual">Cadastro manual</option>
            <option value="pncp">PNCP</option>
          </select>
          <input
            type="text"
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value.toUpperCase())}
            placeholder="Filtrar por UF"
            maxLength={2}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm uppercase outline-none transition-colors focus:border-blue-500"
          />
        </div>

        {filter !== 'prospecting' && filter !== 'prospecting-map' && (
          <div className="grid grid-cols-1 gap-4">
            {loading ? (
              <div className="flex justify-center py-20 text-slate-400">
                <Loader2 className="animate-spin" />
              </div>
            ) : filteredContacts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-white py-20 text-center text-slate-400">
                Nenhum cliente encontrado com os filtros aplicados.
              </div>
            ) : (
              filteredContacts.map((contact) => (
                <div key={contact.id} className="border border-slate-100 rounded-2xl p-6 hover:bg-slate-50 transition-colors flex flex-col md:flex-row justify-between gap-6">
                 <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2 flex-wrap">
                      <h4 className="font-bold text-slate-800 text-lg">{contact.razaoSocial}</h4>
                      <span className={`text-xs px-2 py-1 rounded-full font-bold uppercase ${contact.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                        {contact.status === 'active' ? 'Cliente' : 'Lead'}
                      </span>
                      {contact.source === 'pncp' && <span className="text-xs px-2 py-1 rounded-full font-bold uppercase bg-blue-100 text-blue-700">Contrato público · PNCP</span>}
                    </div>
                    <p className="text-slate-500 text-sm mb-4">{contact.role} • {contact.solution}</p>
                    
                    <div className="flex flex-wrap gap-4 text-sm text-slate-500">
                      <div className="flex items-center gap-1"><Mail size={14}/> {contact.email}</div>
                      <div className="flex items-center gap-2">
                        <span className="flex items-center gap-1"><Phone size={14}/> {contact.phone}</span>
                        {contact.phone && (
                          <button
                            type="button"
                            onClick={() => openWhatsApp(contact.phone)}
                            className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-1 text-[11px] font-bold text-green-700 transition-colors hover:bg-green-100"
                          >
                            WhatsApp
                          </button>
                        )}
                      </div>
                      <div className="flex items-center gap-1"><MapPin size={14}/> {contact.city}</div>
                      <div className="flex items-center gap-1"><Calendar size={14}/> {new Date(contact.date).toLocaleDateString('pt-BR')}</div>
                    </div>

                    {contact.status === 'active' && (
                      <div className="flex gap-2 mt-4">
                        <button onClick={() => { setManagingClient(contact); setManageTab('contracts'); resetSubItemForm('contracts'); }} className="text-blue-600 font-bold text-sm flex items-center gap-2 hover:bg-blue-50 px-3 py-1.5 rounded-lg transition-colors w-fit">
                          <Settings size={16} /> Gerenciar
                        </button>
                        <button onClick={() => openClientModal(contact)} className="text-slate-500 font-bold text-sm flex items-center gap-2 hover:bg-slate-100 px-3 py-1.5 rounded-lg transition-colors w-fit">
                          <Edit2 size={16} /> Editar
                        </button>
                        <button onClick={() => handleDeleteClient(contact.id)} className="text-red-500 font-bold text-sm flex items-center gap-2 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors w-fit">
                          <Trash2 size={16} /> Excluir
                        </button>
                      </div>
                    )}
                 </div>
                 
                 {contact.message && (
                   <div className="md:w-1/3 bg-slate-100 p-4 rounded-xl text-sm text-slate-600 italic">
                     "{contact.message}" <br/>
                     {contact.status === 'lead' && (
                        <button 
                          onClick={() => handleConvert(contact)}
                          className="mt-2 text-blue-600 font-bold text-xs flex items-center gap-1 hover:underline"
                        >
                          <CheckCircle size={12} /> Converter em Cliente
                        </button>
                     )}
                   </div>
                  )}
              </div>
            ))
            )}
          </div>
        )}

        {filter === 'prospecting' && (
          <div className="grid grid-cols-1 gap-4">
            <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Filtrar prospecções</span>
              <select
                value={prospectTypeFilter}
                onChange={(e) => setProspectTypeFilter(e.target.value as typeof prospectTypeFilter)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm outline-none transition-colors focus:border-blue-500"
              >
                <option value="all">Todos os tipos</option>
                <option value="camara">Câmara Municipal</option>
                <option value="prefeitura">Prefeitura</option>
                <option value="secretaria">Secretaria Municipal</option>
                <option value="empresa">Empresa</option>
              </select>
              <button
                type="button"
                onClick={() => setProspectTypeFilter('all')}
                className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100"
              >
                Limpar filtro
              </button>
              <div className="ml-auto flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedProspectIds(filteredProspects.map((prospect) => prospect.id))}
                  className="rounded-xl bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-100"
                >
                  Selecionar todos
                </button>
                <button
                  type="button"
                  onClick={clearProspectSelection}
                  className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100"
                >
                  Limpar seleção
                </button>
                <button
                  type="button"
                  onClick={deleteSelectedProspects}
                  disabled={selectedProspectIds.length === 0 || saving}
                  className="rounded-xl bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Excluir selecionadas ({selectedProspectIds.length})
                </button>
              </div>
            </div>
            {loading ? (
              <div className="flex justify-center py-20 text-slate-400"><Loader2 className="animate-spin" /></div>
            ) : filteredProspects.length === 0 ? (
              <div className="text-center py-20 text-slate-400">Nenhuma prospecção encontrada.</div>
            ) : (
              filteredProspects.map((prospect) => (
                <div key={prospect.id} className="border border-slate-100 rounded-2xl p-6 hover:bg-slate-50 transition-colors">
                  <div className="flex justify-between items-start">
                    <div className="flex items-start gap-4">
                      <label className="mt-1 flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={selectedProspectIds.includes(prospect.id)}
                          onChange={() => toggleProspectSelection(prospect.id)}
                          className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                        />
                      </label>
                      <div>
                        <div className="flex items-center gap-3 mb-2 flex-wrap">
                          <h4 className="font-bold text-slate-800 text-lg">
                            {prospect.tipoOrgao === 'empresa'
                              ? prospect.razaoSocial || prospect.contato || 'Empresa sem nome'
                              : `${prospect.municipio} - ${prospect.estado}`}
                          </h4>
                          <span className="text-xs px-2 py-1 rounded-full font-bold bg-gray-100 text-gray-700 capitalize">
                            {prospectTypeLabel(prospect.tipoOrgao)}
                          </span>
                          {prospect.visited && (
                            <span className="text-xs px-2 py-1 rounded-full font-bold bg-green-100 text-green-700 flex items-center gap-1">
                              <CheckCircle size={12} /> Visitado
                            </span>
                          )}
                          {prospect.tipoOrgao === 'camara' && prospect.sessaoOrdinaria && (
                            <span className="text-xs px-2 py-1 rounded-full font-bold bg-gray-100 text-gray-700 capitalize">Sessão: {prospect.sessaoOrdinaria}</span>
                          )}
                        </div>
                        {prospect.tipoOrgao === 'empresa' ? (
                          <>
                            <p className="text-slate-500 text-sm mb-2">Contato: {prospect.contato || prospect.presidente || 'Não informado'}</p>
                            <div className="flex flex-wrap items-center gap-2 text-slate-500 text-sm">
                              <span>CNPJ: {prospect.cnpj || 'Não informado'}</span>
                              {prospect.phone && (
                                <button
                                  type="button"
                                  onClick={() => openWhatsApp(prospect.phone)}
                                  className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-1 text-[11px] font-bold text-green-700 transition-colors hover:bg-green-100"
                                >
                                  WhatsApp
                                </button>
                              )}
                            </div>
                          </>
                        ) : (
                          <>
                            <p className="text-slate-500 text-sm mb-2 capitalize">{prospectRoleLabel(prospect.tipoOrgao)}: {prospect.presidente}</p>
                            <div className="flex flex-wrap items-center gap-2 text-slate-500 text-sm">
                              <span>Sede: {prospect.endereco}</span>
                              {prospect.phone && (
                                <button
                                  type="button"
                                  onClick={() => openWhatsApp(prospect.phone)}
                                  className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-1 text-[11px] font-bold text-green-700 transition-colors hover:bg-green-100"
                                >
                                  WhatsApp
                                </button>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => openProspectModal(prospect)} className="p-2 text-slate-400 hover:text-blue-600"><Edit2 size={16} /></button>
                      <button
                        onClick={async () => {
                          if (confirm('Deseja excluir esta prospecção? Esta ação não poderá ser desfeita.')) {
                            const success = await prospectService.delete(prospect.id);
                            if (success) loadProspects();
                          }
                        }}
                        className="p-2 text-slate-400 hover:text-red-600"
                        title="Excluir prospecção"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                  {prospect.files && prospect.files.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-slate-100">
                      <h5 className="text-sm font-bold text-slate-600 mb-2">Arquivos</h5>
                      <div className="flex flex-wrap gap-2">
                        {prospect.files.map((file, idx) => (
                          <a key={idx} href={file.base64} download={file.name} className="flex items-center gap-2 bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-xs hover:bg-slate-200">
                            <FileText size={12} /> {file.name}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                  <button 
                    onClick={() => handleConvertProspect(prospect)}
                    className="mt-4 text-blue-600 font-bold text-xs flex items-center gap-1 hover:underline bg-blue-50 px-3 py-2 rounded-lg transition-colors"
                  >
                    <CheckCircle size={14} /> Converter em Cliente Ativo
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {filter === 'prospecting-map' && (
          <ProspectsMap prospects={prospects} />
        )}

        {/* Modal de Novo Cliente */}
        {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center sticky top-0 bg-white z-10">
              <h3 className="text-xl font-bold text-slate-800">{editingClient ? 'Editar Cliente' : convertingProspect ? 'Promover prospect para cliente ativo' : 'Novo Cliente'}</h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleCreateClient} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-bold text-slate-700 mb-2">Razão Social / Nome do Órgão</label>
                  <input type="text" required className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 outline-none transition-all" 
                    value={formData.razaoSocial} onChange={e => setFormData({...formData, razaoSocial: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">CNPJ</label>
                  <div className="flex gap-2">
                    <input type="text" required className="min-w-0 flex-1 px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 outline-none transition-all" 
                      value={formData.cnpj} onChange={e => setFormData({...formData, cnpj: e.target.value})} />
                    <button type="button" onClick={applyCnpjDataToClientForm} disabled={cnpjLoading || formData.cnpj.replace(/\D/g, '').length !== 14} className="shrink-0 rounded-xl bg-blue-50 px-4 py-3 text-sm font-bold text-blue-700 disabled:opacity-50">
                      {cnpjLoading ? <Loader2 className="animate-spin" size={16} /> : 'Buscar'}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Inscrição Municipal</label>
                  <input type="text" className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 outline-none transition-all" 
                    value={formData.inscricaoMunicipal} onChange={e => setFormData({...formData, inscricaoMunicipal: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Nome do Gestor (Prefeito/Presidente)</label>
                  <input type="text" required className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 outline-none transition-all" 
                    value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Cargo / Função</label>
                  <input type="text" required className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 outline-none transition-all" 
                    placeholder="Ex: Prefeito, Presidente, Secretário"
                    value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})} />
                </div>
              </div>

              <div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Email Corporativo</label>
                    <input type="email" required className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 outline-none transition-all" 
                      value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Telefone / WhatsApp</label>
                    <input type="tel" required className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 outline-none transition-all" 
                      value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-slate-800 mb-4 border-b border-slate-100 pb-2">Endereço e Localização</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Município</label>
                    <input type="text" required className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 outline-none transition-all" 
                      value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Estado</label>
                    <input type="text" required maxLength={2} className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 outline-none transition-all" 
                      value={formData.state} onChange={e => setFormData({...formData, state: e.target.value.toUpperCase()})} />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-bold text-slate-700 mb-2">Endereço (Logradouro, Número)</label>
                    <input type="text" required className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 outline-none transition-all" 
                      value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">CEP</label>
                    <input type="text" required className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 outline-none transition-all" 
                      value={formData.cep} onChange={e => setFormData({...formData, cep: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Complemento</label>
                    <input type="text" className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 outline-none transition-all" 
                      value={formData.complement} onChange={e => setFormData({...formData, complement: e.target.value})} />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Serviços contratados</label>
                <div className="space-y-3">
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {initialSoftwares.map(s => <label key={s.id} className="flex items-center gap-2 rounded-xl border border-slate-200 p-3 text-sm font-medium"><input type="checkbox" checked={formData.contractedServices.includes(s.nome_produto)} onChange={e => setFormData({...formData, contractedServices: e.target.checked ? [...formData.contractedServices, s.nome_produto] : formData.contractedServices.filter((item: string) => item !== s.nome_produto)})}/>{s.nome_produto}</label>)}
                  </div>
                  <div className="flex gap-2"><input type="text" id="manual-contracted-service" placeholder="Adicionar serviço contratado" className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm"/><button type="button" onClick={() => {const input=document.getElementById('manual-contracted-service') as HTMLInputElement;const value=input.value.trim();if(value&&!formData.contractedServices.includes(value)){setFormData({...formData,contractedServices:[...formData.contractedServices,value]});input.value='';}}} className="rounded-xl border px-4 py-3 text-sm font-bold">Adicionar serviço</button></div>
                  {formData.contractedServices.filter((item: string) => !initialSoftwares.some(s => s.nome_produto === item)).map((item: string) => <button key={item} type="button" onClick={() => setFormData({...formData,contractedServices:formData.contractedServices.filter((service: string) => service !== item)})} className="mr-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">{item} ×</button>)}
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Responsável Financeiro (Nome/Contato)</label>
                <input type="text" className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 outline-none transition-all" 
                  value={formData.financialContact} onChange={e => setFormData({...formData, financialContact: e.target.value})} />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Observações</label>
                <textarea rows={3} className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 outline-none transition-all resize-none" 
                  value={formData.message} onChange={e => setFormData({...formData, message: e.target.value})} />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-6 py-2 rounded-xl font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  disabled={saving}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-xl font-semibold shadow-lg shadow-blue-600/20 transition-all hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {saving ? <Loader2 className="animate-spin" size={20} /> : <UserPlus size={20} />}
                  {editingClient ? 'Salvar Alterações' : convertingProspect ? 'Promover para cliente ativo' : 'Cadastrar Cliente'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Prospecção */}
      {isProspectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center sticky top-0 bg-white z-10">
              <h3 className="text-xl font-bold text-slate-800">{editingProspect ? 'Editar Prospecção' : 'Nova Prospecção'}</h3>
              <button onClick={() => setIsProspectModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors"><X size={24} /></button>
            </div>
            <form onSubmit={handleProspectSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Tipo de Órgão</label>
                  <select required className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-white" value={prospectFormData.tipoOrgao} onChange={e => setProspectFormData({...prospectFormData, tipoOrgao: e.target.value as any})}>
                    <option value="camara">Câmara Municipal</option>
                    <option value="prefeitura">Prefeitura</option>
                    <option value="secretaria">Secretaria Municipal</option>
                    <option value="empresa">Empresa</option>
                  </select>
                </div>
                <div className="pt-6 flex items-center gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="rounded text-blue-600 h-5 w-5 focus:ring-blue-500"
                      checked={!!prospectFormData.visited}
                      onChange={e => setProspectFormData({...prospectFormData, visited: e.target.checked})}
                    />
                    <span className="font-medium text-slate-700">Visitado</span>
                  </label>
                  {prospectFormData.visited && (
                    <input 
                      type="date"
                      className="px-4 py-2 rounded-xl border border-slate-200"
                      value={prospectFormData.visitDate || ''}
                      onChange={e => setProspectFormData({...prospectFormData, visitDate: e.target.value})}
                    />
                  )}
                </div>
              </div>
              {prospectFormData.tipoOrgao === 'empresa' ? (
                <>
                  <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-4">
                    <div className="mb-4 flex items-center gap-2 text-blue-700">
                      <Building2 size={18} />
                      <span className="text-sm font-bold uppercase tracking-wide">Dados da empresa</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Razão Social</label>
                        <input
                          type="text"
                          required
                          className="w-full px-4 py-2 rounded-xl border border-slate-200"
                          value={prospectFormData.razaoSocial}
                          onChange={e => setProspectFormData({...prospectFormData, razaoSocial: e.target.value})}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">CNPJ</label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            required
                            className="min-w-0 flex-1 px-4 py-2 rounded-xl border border-slate-200"
                            value={prospectFormData.cnpj}
                            onChange={e => setProspectFormData({...prospectFormData, cnpj: e.target.value})}
                          />
                          <button
                            type="button"
                            onClick={applyCnpjDataToProspectForm}
                            disabled={cnpjLoading || prospectFormData.cnpj.replace(/\D/g, '').length !== 14}
                            className="shrink-0 rounded-xl bg-blue-50 px-4 py-2 text-sm font-bold text-blue-700 disabled:opacity-50"
                          >
                            {cnpjLoading ? <Loader2 className="animate-spin" size={16} /> : 'Buscar'}
                          </button>
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Responsável</label>
                        <input
                          type="text"
                          className="w-full px-4 py-2 rounded-xl border border-slate-200"
                          value={prospectFormData.contato}
                          onChange={e => setProspectFormData({...prospectFormData, contato: e.target.value})}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Email</label>
                        <input
                          type="email"
                          className="w-full px-4 py-2 rounded-xl border border-slate-200"
                          value={prospectFormData.email}
                          onChange={e => setProspectFormData({...prospectFormData, email: e.target.value})}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Telefone</label>
                        <input
                          type="tel"
                          className="w-full px-4 py-2 rounded-xl border border-slate-200"
                          value={prospectFormData.phone}
                          onChange={e => setProspectFormData({...prospectFormData, phone: e.target.value})}
                        />
                      </div>
                    </div>

                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Município</label>
                      <input type="text" required className="w-full px-4 py-2 rounded-xl border border-slate-200" value={prospectFormData.municipio} onChange={e => setProspectFormData({...prospectFormData, municipio: e.target.value})} />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Estado</label>
                      <input type="text" required maxLength={2} className="w-full px-4 py-2 rounded-xl border border-slate-200" value={prospectFormData.estado} onChange={e => setProspectFormData({...prospectFormData, estado: e.target.value.toUpperCase()})} />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Endereço</label>
                      <input type="text" className="w-full px-4 py-2 rounded-xl border border-slate-200" value={prospectFormData.endereco} onChange={e => setProspectFormData({...prospectFormData, endereco: e.target.value})} />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">CEP</label>
                      <input type="text" className="w-full px-4 py-2 rounded-xl border border-slate-200" value={prospectFormData.cep} onChange={e => setProspectFormData({...prospectFormData, cep: e.target.value})} />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-bold text-slate-700 mb-2">Observações</label>
                      <textarea className="w-full px-4 py-2 rounded-xl border border-slate-200 resize-none" rows={3} value={prospectFormData.notes} onChange={e => setProspectFormData({...prospectFormData, notes: e.target.value})} />
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Município</label>
                      <input type="text" required className="w-full px-4 py-2 rounded-xl border border-slate-200" value={prospectFormData.municipio} onChange={e => setProspectFormData({...prospectFormData, municipio: e.target.value})} />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Estado</label>
                      <input type="text" required maxLength={2} className="w-full px-4 py-2 rounded-xl border border-slate-200" value={prospectFormData.estado} onChange={e => setProspectFormData({...prospectFormData, estado: e.target.value.toUpperCase()})} />
                    </div>
                  </div>
                  {prospectFormData.tipoOrgao === 'camara' && (
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Sessão Ordinária (Info)</label>
                      <input type="text" className="w-full px-4 py-2 rounded-xl border border-slate-200" value={prospectFormData.sessaoOrdinaria} onChange={e => setProspectFormData({...prospectFormData, sessaoOrdinaria: e.target.value})} />
                    </div>
                  )}
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Endereço (Sede)</label>
                    <input type="text" className="w-full px-4 py-2 rounded-xl border border-slate-200" value={prospectFormData.endereco} onChange={e => setProspectFormData({...prospectFormData, endereco: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">
                      {prospectRoleLabel(prospectFormData.tipoOrgao)} (Atual)
                    </label>
                    <input type="text" className="w-full px-4 py-2 rounded-xl border border-slate-200" value={prospectFormData.presidente} onChange={e => setProspectFormData({...prospectFormData, presidente: e.target.value})} />
                  </div>
                </>
              )}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Arquivos</label>
                <div className="border-2 border-dashed border-slate-300 rounded-xl p-4 text-center hover:bg-slate-50 transition-colors cursor-pointer relative">
                  <input type="file" multiple onChange={handleProspectFileChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                  <div className="flex flex-col items-center gap-2 text-slate-500">
                    <Upload size={24} />
                    <span className="text-sm font-medium">Adicionar arquivos</span>
                  </div>
                </div>
                {prospectFormData.files.length > 0 && (
                  <div className="mt-4 space-y-2">
                    {prospectFormData.files.map((file, idx) => (
                      <div key={idx} className="flex items-center justify-between bg-slate-50 p-2 rounded-lg text-sm">
                        <span className="text-slate-700 truncate">{file.name}</span>
                        <button type="button" onClick={() => removeProspectFile(idx)} className="text-red-500 p-1 hover:bg-red-100 rounded-full"><Trash2 size={14} /></button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setIsProspectModalOpen(false)} className="px-6 py-2 rounded-xl font-semibold text-slate-600 hover:bg-slate-50 transition-colors">Cancelar</button>
                <button type="submit" disabled={saving} className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-xl font-semibold shadow-lg shadow-green-600/20 transition-all disabled:opacity-70 flex items-center gap-2">
                  {saving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                  Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Gestão do Cliente */}
      {managingClient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <div>
                <h3 className="text-xl font-bold text-slate-800">{managingClient.razaoSocial}</h3>
                <p className="text-sm text-slate-500">Gestão de Cliente</p>
              </div>
              <button onClick={() => setManagingClient(null)} className="text-slate-400 hover:text-slate-600 transition-colors"><X size={24} /></button>
            </div>

            <div className="flex border-b border-slate-200 overflow-x-auto">
               {[
                 { id: 'contracts', label: 'Contratos', icon: FileText },
                 { id: 'adjustments', label: 'Reajustes', icon: TrendingUp },
                 { id: 'invoices', label: 'Notas Fiscais', icon: DollarSign },
                 { id: 'proposals', label: 'Propostas', icon: Paperclip },
                 { id: 'reports', label: 'Relatórios', icon: FileBarChart },
               ].map(tab => (
                 <button
                    key={tab.id}
                    onClick={() => { setManageTab(tab.id as any); resetSubItemForm(tab.id as any); }}
                    className={`flex items-center gap-2 px-6 py-4 font-medium text-sm whitespace-nowrap transition-colors ${manageTab === tab.id ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50/50' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'}`}
                 >
                    <tab.icon size={16} /> {tab.label}
                 </button>
               ))}
            </div>

            <div className="flex-1 overflow-y-auto p-6 bg-slate-50">
               {/* Formulário de Adição */}
               {manageTab !== 'billing' && (
               <form onSubmit={handleAddSubItem} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 mb-8">
                  <h4 className="font-bold text-slate-700 mb-4 flex items-center gap-2"><Plus size={16}/> Adicionar Novo</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                     {manageTab === 'contracts' && (
                       <>
                         <input type="text" placeholder="Título do Contrato" required className="px-4 py-2 rounded-lg border border-slate-200" value={subItemForm.title || ''} onChange={e => setSubItemForm({...subItemForm, title: e.target.value})} />
                         <input type="date" required className="px-4 py-2 rounded-lg border border-slate-200" value={subItemForm.startDate || ''} onChange={e => setSubItemForm({...subItemForm, startDate: e.target.value})} />
                         <input type="date" required className="px-4 py-2 rounded-lg border border-slate-200" value={subItemForm.endDate || ''} onChange={e => setSubItemForm({...subItemForm, endDate: e.target.value})} />
                         <input type="number" placeholder="Valor (R$)" required className="px-4 py-2 rounded-lg border border-slate-200" value={subItemForm.value || ''} onChange={e => setSubItemForm({...subItemForm, value: Number(e.target.value)})} />
                       </>
                     )}
                     {manageTab === 'adjustments' && (
                       <>
                         <input type="date" required className="px-4 py-2 rounded-lg border border-slate-200" value={subItemForm.date || ''} onChange={e => setSubItemForm({...subItemForm, date: e.target.value})} />
                         <input type="number" placeholder="Porcentagem (%)" required className="px-4 py-2 rounded-lg border border-slate-200" value={subItemForm.percentage || ''} onChange={e => setSubItemForm({...subItemForm, percentage: Number(e.target.value)})} />
                         <input type="number" placeholder="Novo Valor (R$)" required className="px-4 py-2 rounded-lg border border-slate-200" value={subItemForm.newValue || ''} onChange={e => setSubItemForm({...subItemForm, newValue: Number(e.target.value)})} />
                         <input type="text" placeholder="Observação" className="px-4 py-2 rounded-lg border border-slate-200 md:col-span-3" value={subItemForm.observation || ''} onChange={e => setSubItemForm({...subItemForm, observation: e.target.value})} />
                       </>
                     )}
                     {manageTab === 'invoices' && (
                       <>
                         <input type="month" required className="px-4 py-2 rounded-lg border border-slate-200" value={subItemForm.month || ''} onChange={e => setSubItemForm({...subItemForm, month: e.target.value})} />
                         <input type="number" placeholder="Valor (R$)" required className="px-4 py-2 rounded-lg border border-slate-200" value={subItemForm.amount || ''} onChange={e => setSubItemForm({...subItemForm, amount: Number(e.target.value)})} />
                         <select className="px-4 py-2 rounded-lg border border-slate-200 bg-white" value={subItemForm.status || 'sent'} onChange={e => setSubItemForm({...subItemForm, status: e.target.value})}>
                           <option value="sent">Enviada</option>
                           <option value="pending">Pendente</option>
                           <option value="paid">Paga</option>
                         </select>
                       </>
                     )}
                     {manageTab === 'proposals' && (
                       <>
                         <input type="date" required className="px-4 py-2 rounded-lg border border-slate-200" value={subItemForm.date || ''} onChange={e => setSubItemForm({...subItemForm, date: e.target.value})} />
                         <input type="text" placeholder="Título" required className="px-4 py-2 rounded-lg border border-slate-200" value={subItemForm.title || ''} onChange={e => setSubItemForm({...subItemForm, title: e.target.value})} />
                         <input type="number" placeholder="Valor (R$)" required className="px-4 py-2 rounded-lg border border-slate-200" value={subItemForm.value || ''} onChange={e => setSubItemForm({...subItemForm, value: Number(e.target.value)})} />
                         <select className="px-4 py-2 rounded-lg border border-slate-200 bg-white" value={subItemForm.status || 'sent'} onChange={e => setSubItemForm({...subItemForm, status: e.target.value})}>
                           <option value="sent">Enviada</option>
                           <option value="accepted">Aceita</option>
                           <option value="rejected">Rejeitada</option>
                         </select>
                       </>
                     )}
                     {manageTab === 'reports' && (
                       <>
                         <input type="month" required className="px-4 py-2 rounded-lg border border-slate-200" value={subItemForm.month || ''} onChange={e => setSubItemForm({...subItemForm, month: e.target.value})} />
                         <input type="text" placeholder="Título do Relatório" required className="px-4 py-2 rounded-lg border border-slate-200 md:col-span-2" value={subItemForm.title || ''} onChange={e => setSubItemForm({...subItemForm, title: e.target.value})} />
                       </>
                     )}
                     
                     {/* File Upload for all tabs except adjustments (optional) */}
                     {manageTab !== 'adjustments' && (
                       <div className="md:col-span-3">
                         <label className="block text-xs font-bold text-slate-500 mb-1">Anexar Arquivo (PDF/Imagem)</label>
                         <input type="file" onChange={e => handleFileToBase64(e)} className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"/>
                       </div>
                     )}
                  </div>
                  <div className="flex justify-end">
                    <button type="submit" disabled={saving} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-bold shadow-md transition-all disabled:opacity-70 flex items-center gap-2">
                      {saving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />} Salvar
                    </button>
                  </div>
               </form>
               )}

               {/* Formulário de Cobrança */}
               {manageTab === 'billing' && (
                 <form onSubmit={handleSendBilling} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 mb-8 space-y-4">
                    <h4 className="font-bold text-slate-700 mb-4 flex items-center gap-2"><DollarSign size={16}/> Nova Cobrança</h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <select 
                        required
                        className="px-4 py-2 rounded-lg border border-slate-200 bg-white"
                        value={billingForm.senderCompany}
                        onChange={e => {
                          const company = e.target.value;
                          setBillingForm({...billingForm, senderCompany: company, selectedCertificates: []});
                        }}
                      >
                        <option value="">Empresa Emitente</option>
                        {myCompanies.map(c => (
                          <option key={c.id} value={c.razaoSocial}>{c.razaoSocial}</option>
                        ))}
                      </select>
                      <select 
                        className="px-4 py-2 rounded-lg border border-slate-200 bg-white"
                        value={billingForm.solutionSelect}
                        onChange={e => setBillingForm({...billingForm, solutionSelect: e.target.value})}
                      >
                        <option value="">Selecione o Contrato</option>
                        {managingClient.contracts?.map((c: any) => (
                          <option key={c.id} value={c.title}>{c.title}</option>
                        ))}
                      </select>
                      <input type="text" placeholder="Título da Cobrança" required className="px-4 py-2 rounded-lg border border-slate-200" value={billingForm.title} onChange={e => setBillingForm({...billingForm, title: e.target.value})} />
                      <input type="number" placeholder="Valor (R$)" required className="px-4 py-2 rounded-lg border border-slate-200" value={billingForm.value} onChange={e => setBillingForm({...billingForm, value: e.target.value})} />
                      
                      <select className="px-4 py-2 rounded-lg border border-slate-200 bg-white" value={billingForm.bankAccount} onChange={e => setBillingForm({...billingForm, bankAccount: e.target.value})}>
                        <option value="">Selecione a Conta Bancária</option>
                        {financialSettings?.bankAccounts?.map((acc: any) => (
                          <option key={acc.id} value={[acc.bankName && `Banco ${acc.bankName}`, acc.agency && `Agência ${acc.agency}`, acc.accountNumber && `Conta ${acc.accountNumber}`].filter(Boolean).join(' · ')}>
                            {[acc.bankName && `Banco ${acc.bankName}`, acc.agency && `Agência ${acc.agency}`, acc.accountNumber && `Conta ${acc.accountNumber}`].filter(Boolean).join(' · ')}
                          </option>
                        ))}
                      </select>
                      <select className="px-4 py-2 rounded-lg border border-slate-200 bg-white" value={billingForm.pixKey} onChange={e => setBillingForm({...billingForm, pixKey: e.target.value})}>
                        <option value="">Selecione a Chave PIX</option>
                        {financialSettings?.pixKeys?.map((pix: any) => (
                          <option key={pix.id} value={`${pix.type.toUpperCase()}: ${pix.key}`}>
                            {pix.type.toUpperCase()}: ${pix.key}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1">Upload Nota Fiscal</label>
                        <input type="file" onChange={e => {
                           if (e.target.files && e.target.files[0]) {
                             const reader = new FileReader();
                             reader.onload = () => setBillingForm(prev => ({ ...prev, invoiceFile: reader.result as string }));
                             reader.readAsDataURL(e.target.files[0]);
                           }
                        }} className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"/>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1">Upload Relatório</label>
                        <input type="file" onChange={e => {
                           if (e.target.files && e.target.files[0]) {
                             const reader = new FileReader();
                             reader.onload = () => setBillingForm(prev => ({ ...prev, reportFile: reader.result as string }));
                             reader.readAsDataURL(e.target.files[0]);
                           }
                        }} className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"/>
                      </div>
                    </div>

                    <label className="block text-xs font-bold text-slate-500">Anexos extras (PDF ou imagem)
                      <input type="file" multiple accept=".pdf,image/*" onChange={e => {
                        const files = Array.from(e.target.files || []);
                        Promise.all(files.map(file => new Promise<{name:string;dataUrl:string}>((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve({name:file.name,dataUrl:String(reader.result)});reader.onerror=reject;reader.readAsDataURL(file)}))).then(extraAttachments=>setBillingForm(prev=>({...prev,extraAttachments:[...prev.extraAttachments,...extraAttachments]})));
                        e.currentTarget.value = '';
                      }} className="mt-2 block w-full rounded-xl border border-slate-200 p-3 text-sm font-normal"/>
                      {billingForm.extraAttachments.length > 0 && <span className="mt-2 block space-y-1">{billingForm.extraAttachments.map((file,index)=><span key={`${file.name}-${index}`} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 font-normal text-slate-700">{file.name}<button type="button" onClick={()=>setBillingForm(prev=>({...prev,extraAttachments:prev.extraAttachments.filter((_,i)=>i!==index)}))} className="ml-3 text-rose-600">Remover</button></span>)}</span>}
                    </label>

                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Anexar Documentação (Certidões Vigentes)</label>
                      <div className="flex flex-wrap gap-2">
                        {!billingForm.senderCompany ? (
                          <p className="text-sm text-slate-400 italic">Selecione uma empresa para filtrar as certidões.</p>
                        ) : certificates.filter(cert => {
                          if ((cert as any).company !== billingForm.senderCompany) return false;
                          if (!cert.expiryDate) return false;
                          const today = new Date();
                          today.setHours(0, 0, 0, 0);
                          const [year, month, day] = cert.expiryDate.split('-').map(Number);
                          const expiry = new Date(year, month - 1, day);
                          return expiry >= today;
                        }).map(cert => {
                          const isSelected = billingForm.selectedCertificates.includes(cert.id);
                          return (
                            <button
                              key={cert.id}
                              type="button"
                              onClick={() => {
                                setBillingForm(prev => ({
                                  ...prev,
                                  selectedCertificates: isSelected
                                    ? prev.selectedCertificates.filter(id => id !== cert.id)
                                    : [...prev.selectedCertificates, cert.id]
                                }));
                              }}
                              className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-all ${
                                isSelected 
                                  ? 'bg-blue-50 border-blue-200 text-blue-700 shadow-sm' 
                                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                              }`}
                            >
                              {isSelected ? <CheckCircle size={16} className="text-blue-600" /> : <div className="w-4 h-4 rounded-full border border-slate-300 bg-white" />}
                              <span className="text-sm font-medium">{cert.name}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <textarea rows={4} placeholder="Texto do Email" className="w-full px-4 py-2 rounded-lg border border-slate-200 resize-none" value={billingForm.emailText} onChange={e => setBillingForm({...billingForm, emailText: e.target.value})} />

                    <div className="flex justify-end">
                      <button type="submit" disabled={saving} className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-bold shadow-md transition-all disabled:opacity-70 flex items-center gap-2">
                        {saving ? <Loader2 className="animate-spin" size={16} /> : <Send size={16} />} Enviar Cobrança
                      </button>
                    </div>
                 </form>
               )}

               {/* Lista de Cobranças Enviadas (Histórico) */}
               {manageTab === 'billing' && (
                 <div className="mt-8">
                   <h4 className="font-bold text-slate-700 mb-4">Histórico de Cobranças Enviadas</h4>
                   <div className="space-y-3">
                     {(managingClient.cobrancas || []).slice().reverse().map((item: any, idx: number) => {
                        if (!item) return null;
                        return (
                        <div key={idx} className="bg-white p-4 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors">
                           <div className="flex justify-between items-start">
                             <div>
                                <h5 className="font-bold text-slate-800">{item.title}</h5>
                                <p className="text-sm text-slate-500">Contrato: {item.solutionSelect || 'N/A'}</p>
                                <p className="text-sm text-slate-500">Valor: R$ {Number(item.value).toFixed(2)}</p>
                                <p className="text-xs text-slate-400 mt-1">{new Date(item.date).toLocaleDateString('pt-BR')} às {new Date(item.date).toLocaleTimeString('pt-BR')}</p>
                             </div>
                             <div className="flex flex-col items-end gap-2">
                               <span className="text-xs px-2 py-1 rounded-full font-bold uppercase bg-green-100 text-green-700 flex items-center gap-1">
                                 <CheckCircle size={12} /> Enviada
                               </span>
                               <button 
                                 onClick={() => handleSendToFinancial(item)}
                                 className="text-[10px] font-bold text-blue-600 hover:underline flex items-center gap-1"
                               >
                                 <TrendingUp size={10} /> Lançar no Financeiro
                               </button>
                             </div>
                           </div>
                        </div>
                        );
                     })}
                     {(!managingClient.cobrancas || managingClient.cobrancas.length === 0) && (
                       <p className="text-center text-slate-400 py-4">Nenhuma cobrança enviada ainda.</p>
                     )}
                   </div>
                 </div>
               )}

               {/* Lista de Itens */}
               {manageTab !== 'billing' && (
               <div className="space-y-3">
                 {(managingClient[manageTab] || []).length === 0 ? (
                   <p className="text-center text-slate-400 py-8">Nenhum registro encontrado.</p>
                 ) : (
                   (managingClient[manageTab] as any[]).map((item, idx) => {
                     if (!item) return null;
                     return (
                     <div key={idx} className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col md:flex-row justify-between items-center gap-4">
                        <div className="flex-1">
                          {manageTab === 'contracts' && (
                            <div>
                              <div className="flex flex-wrap items-center gap-2"><h5 className="font-bold text-slate-800">{item.title}</h5>{item.source==='pncp'&&<span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-700">IMPORTADO DO PNCP</span>}</div>
                              <p className="text-sm text-slate-500">{item.startDate?new Date(`${item.startDate}T12:00:00`).toLocaleDateString('pt-BR'):'Data não informada'}{item.endDate?` até ${new Date(`${item.endDate}T12:00:00`).toLocaleDateString('pt-BR')}`:''} • {Number(item.value||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}</p>
                              {item.processNumber&&<p className="mt-1 text-xs text-slate-400">Processo {item.processNumber} · {item.sourceId}</p>}
                            </div>
                          )}
                          {manageTab === 'adjustments' && (
                            <div>
                              <h5 className="font-bold text-slate-800">{new Date(item.date).toLocaleDateString()}</h5>
                              <p className="text-sm text-slate-500">{item.percentage}% de aumento • Novo Valor: R$ {item.newValue}</p>
                              {item.observation && <p className="text-xs text-slate-400 mt-1">Obs: {item.observation}</p>}
                            </div>
                          )}
                          {manageTab === 'invoices' && (
                            <div className="flex items-center gap-3">
                              <div>
                                <h5 className="font-bold text-slate-800">{item.month}</h5>
                                <p className="text-sm text-slate-500">R$ {item.amount}</p>
                              </div>
                              <span className={`text-xs px-2 py-1 rounded-full font-bold uppercase ${item.status === 'paid' ? 'bg-green-100 text-green-700' : item.status === 'sent' ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                {item.status === 'paid' ? 'Paga' : item.status === 'sent' ? 'Enviada' : 'Pendente'}
                              </span>
                            </div>
                          )}
                          {manageTab === 'proposals' && (
                            <div>
                              <h5 className="font-bold text-slate-800">{item.title}</h5>
                              <p className="text-sm text-slate-500">{new Date(item.date).toLocaleDateString()} • R$ {item.value}</p>
                              <span className={`text-xs px-2 py-1 rounded-full font-bold uppercase mt-1 inline-block ${item.status === 'accepted' ? 'bg-green-100 text-green-700' : item.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
                                {item.status === 'accepted' ? 'Aceita' : item.status === 'rejected' ? 'Rejeitada' : 'Enviada'}
                              </span>
                            </div>
                          )}
                          {manageTab === 'reports' && (
                            <div>
                              <h5 className="font-bold text-slate-800">{item.title}</h5>
                              <p className="text-sm text-slate-500">Referência: {item.month}</p>
                            </div>
                          )}
                        </div>

                        {item.fileUrl && (
                          <a href={item.fileUrl} download className="flex items-center gap-2 text-blue-600 hover:bg-blue-50 px-3 py-2 rounded-lg transition-colors text-sm font-medium">
                            <Download size={16} /> Baixar Anexo
                          </a>
                        )}
                     </div>
                   );
                   })
                 )}
               </div>
               )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
