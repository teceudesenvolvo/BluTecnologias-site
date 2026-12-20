"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mutateFinancialConfiguration = exports.importCashFlowTransactions = exports.commandCashFlowTransaction = exports.settleCashFlowTransaction = exports.createCashFlowTransaction = exports.mutateFinancialProject = exports.allocateFinancialTransaction = exports.mutateCostCenter = exports.adjustBankAccountBalance = exports.transferBetweenBankAccounts = exports.commandCollection = exports.addCollectionEvent = exports.receiveCollection = exports.mutateCollection = exports.mutateBankAccount = exports.dailyBillingMaintenance = exports.processBillingWebhookEvent = exports.pagarmeWebhook = exports.infinitePayWebhook = exports.billingPaymentCheck = exports.billingAdminPlans = exports.billingGatewayPublic = exports.billingPublicPlans = exports.billingSummary = exports.billingCheckout = exports.ecommerceStore = exports.accountantWorkspace = exports.acceptCompanyInvitation = exports.manageCompanyMembership = exports.linkAccountantToCompanies = exports.findGlobalProfessional = exports.listManagedCompanies = exports.managePointOfSalePaymentSettings = exports.checkPointOfSalePayment = exports.createPointOfSalePayment = exports.managePointOfSaleRegister = exports.completePublicSale = exports.commandFinancialReport = exports.queryFinancialReport = exports.getFinancialOverview = exports.commandDrePeriod = exports.commandBudget = exports.commandReconciliation = exports.importBankStatement = exports.commandTaxRecord = exports.mutateTaxRecord = exports.recordElectionPageView = exports.downloadDocumentsZip = exports.customerReferralProgram = exports.selicPanel = void 0;
exports.serviceScheduling = exports.commandFiscalDocument = exports.mutateFiscalDocument = exports.processFirestoreMailQueue = exports.dispatchDailyCompanyNotificationDigests = exports.handleInboundEmail = exports.sendBillingEmailHttp = exports.sendBillingEmail = exports.portalComprasPublicasProxy = exports.lookupProductBarcode = exports.tceCeProxy = exports.comprasGovProxy = exports.pncpProxy = exports.helloWorld = exports.deleteBluHqUser = exports.mutateBillingProvider = void 0;
const functions = require("firebase-functions");
var selicPanel_1 = require("./selicPanel");
Object.defineProperty(exports, "selicPanel", { enumerable: true, get: function () { return selicPanel_1.selicPanel; } });
var customerReferrals_1 = require("./customerReferrals");
Object.defineProperty(exports, "customerReferralProgram", { enumerable: true, get: function () { return customerReferrals_1.customerReferralProgram; } });
var documentZip_1 = require("./documentZip");
Object.defineProperty(exports, "downloadDocumentsZip", { enumerable: true, get: function () { return documentZip_1.downloadDocumentsZip; } });
const admin = require("firebase-admin");
const nodemailer = require("nodemailer");
const cors = require("cors");
const https = require("https");
exports.recordElectionPageView = functions.https.onRequest(async (req, res) => {
    res.set('Access-Control-Allow-Origin', '*');
    res.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.set('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') {
        res.status(204).send('');
        return;
    }
    if (req.method !== 'POST') {
        res.status(405).json({ error: 'method-not-allowed' });
        return;
    }
    try {
        const requestedPath = typeof req.body?.path === 'string' ? req.body.path : '/eleicoes/apuracao';
        const path = requestedPath.startsWith('/') ? requestedPath.split('?')[0].slice(0, 300) : '/';
        const date = new Date().toISOString().slice(0, 10);
        const pageId = Buffer.from(path).toString('base64url');
        const database = admin.firestore();
        const pageRef = database.collection('portalPageViews').doc(`${date}_${pageId}`);
        const sessionId = typeof req.body?.sessionId === 'string' && /^[a-zA-Z0-9_-]{16,80}$/.test(req.body.sessionId)
            ? req.body.sessionId
            : '';
        await database.runTransaction(async (transaction) => {
            const sessionRef = sessionId ? database.collection('portalPageViewSessions').doc(sessionId) : null;
            const session = sessionRef ? await transaction.get(sessionRef) : null;
            transaction.set(pageRef, {
                date,
                path,
                count: admin.firestore.FieldValue.increment(1),
                lastViewAt: admin.firestore.FieldValue.serverTimestamp(),
            }, { merge: true });
            if (sessionRef) {
                const existingEvents = session?.data()?.events;
                const events = Array.isArray(existingEvents) ? existingEvents : [];
                transaction.set(sessionRef, {
                    events: [...events, { path, at: Date.now() }].slice(-80),
                    lastActivityAt: admin.firestore.FieldValue.serverTimestamp(),
                }, { merge: true });
            }
        });
        res.status(204).send('');
    }
    catch (error) {
        console.error('Failed to record election page view', error);
        res.status(500).json({ error: 'record-failed' });
    }
});
var taxManagement_1 = require("./taxManagement");
Object.defineProperty(exports, "mutateTaxRecord", { enumerable: true, get: function () { return taxManagement_1.mutateTaxRecord; } });
Object.defineProperty(exports, "commandTaxRecord", { enumerable: true, get: function () { return taxManagement_1.commandTaxRecord; } });
var reconciliation_1 = require("./reconciliation");
Object.defineProperty(exports, "importBankStatement", { enumerable: true, get: function () { return reconciliation_1.importBankStatement; } });
Object.defineProperty(exports, "commandReconciliation", { enumerable: true, get: function () { return reconciliation_1.commandReconciliation; } });
var budgets_1 = require("./budgets");
Object.defineProperty(exports, "commandBudget", { enumerable: true, get: function () { return budgets_1.commandBudget; } });
var dre_1 = require("./dre");
Object.defineProperty(exports, "commandDrePeriod", { enumerable: true, get: function () { return dre_1.commandDrePeriod; } });
var financialOverview_1 = require("./financialOverview");
Object.defineProperty(exports, "getFinancialOverview", { enumerable: true, get: function () { return financialOverview_1.getFinancialOverview; } });
var financialReports_1 = require("./financialReports");
Object.defineProperty(exports, "queryFinancialReport", { enumerable: true, get: function () { return financialReports_1.queryFinancialReport; } });
Object.defineProperty(exports, "commandFinancialReport", { enumerable: true, get: function () { return financialReports_1.commandFinancialReport; } });
var pdv_1 = require("./pdv");
Object.defineProperty(exports, "completePublicSale", { enumerable: true, get: function () { return pdv_1.completePublicSale; } });
Object.defineProperty(exports, "managePointOfSaleRegister", { enumerable: true, get: function () { return pdv_1.managePointOfSaleRegister; } });
Object.defineProperty(exports, "createPointOfSalePayment", { enumerable: true, get: function () { return pdv_1.createPointOfSalePayment; } });
Object.defineProperty(exports, "checkPointOfSalePayment", { enumerable: true, get: function () { return pdv_1.checkPointOfSalePayment; } });
Object.defineProperty(exports, "managePointOfSalePaymentSettings", { enumerable: true, get: function () { return pdv_1.managePointOfSalePaymentSettings; } });
var accountantAccess_1 = require("./accountantAccess");
Object.defineProperty(exports, "listManagedCompanies", { enumerable: true, get: function () { return accountantAccess_1.listManagedCompanies; } });
Object.defineProperty(exports, "findGlobalProfessional", { enumerable: true, get: function () { return accountantAccess_1.findGlobalProfessional; } });
Object.defineProperty(exports, "linkAccountantToCompanies", { enumerable: true, get: function () { return accountantAccess_1.linkAccountantToCompanies; } });
Object.defineProperty(exports, "manageCompanyMembership", { enumerable: true, get: function () { return accountantAccess_1.manageCompanyMembership; } });
Object.defineProperty(exports, "acceptCompanyInvitation", { enumerable: true, get: function () { return accountantAccess_1.acceptCompanyInvitation; } });
Object.defineProperty(exports, "accountantWorkspace", { enumerable: true, get: function () { return accountantAccess_1.accountantWorkspace; } });
var ecommerceStore_1 = require("./ecommerceStore");
Object.defineProperty(exports, "ecommerceStore", { enumerable: true, get: function () { return ecommerceStore_1.ecommerceStore; } });
var billingFunctions_1 = require("./src/modules/billing/presentation/billingFunctions");
Object.defineProperty(exports, "billingCheckout", { enumerable: true, get: function () { return billingFunctions_1.billingCheckout; } });
Object.defineProperty(exports, "billingSummary", { enumerable: true, get: function () { return billingFunctions_1.billingSummary; } });
Object.defineProperty(exports, "billingPublicPlans", { enumerable: true, get: function () { return billingFunctions_1.billingPublicPlans; } });
Object.defineProperty(exports, "billingGatewayPublic", { enumerable: true, get: function () { return billingFunctions_1.billingGatewayPublic; } });
Object.defineProperty(exports, "billingAdminPlans", { enumerable: true, get: function () { return billingFunctions_1.billingAdminPlans; } });
Object.defineProperty(exports, "billingPaymentCheck", { enumerable: true, get: function () { return billingFunctions_1.billingPaymentCheck; } });
Object.defineProperty(exports, "infinitePayWebhook", { enumerable: true, get: function () { return billingFunctions_1.infinitePayWebhook; } });
Object.defineProperty(exports, "pagarmeWebhook", { enumerable: true, get: function () { return billingFunctions_1.pagarmeWebhook; } });
Object.defineProperty(exports, "processBillingWebhookEvent", { enumerable: true, get: function () { return billingFunctions_1.processBillingWebhookEvent; } });
Object.defineProperty(exports, "dailyBillingMaintenance", { enumerable: true, get: function () { return billingFunctions_1.dailyBillingMaintenance; } });
const financialConfigurationCollections = {
    categories: 'financialCategories', approvals: 'financialApprovalFlows', dre: 'dreAccounts',
    paymentMethods: 'financialConfigurationItems', collectionRules: 'financialConfigurationItems',
    taxes: 'financialConfigurationItems', numbering: 'financialConfigurationItems',
    permissions: 'financialConfigurationItems', preferences: 'financialConfigurationItems',
    integrations: 'financialConfigurationItems',
};
const financialAdministratorRoles = ['proprietário', 'proprietario', 'owner', 'administrador', 'administrator', 'financeiro'];
const configurationActions = ['create', 'update', 'inactivate'];
async function financialMembership(uid) {
    const membership = await admin.firestore().collection('companyUsers').where('userId', '==', uid).limit(1).get();
    if (!membership.empty)
        return membership.docs[0].data();
    return { companyId: `company-${uid}`, role: 'proprietário' };
}
function financialTenantAliases(uid, membership) {
    return new Set([membership.companyId, uid, `company-${uid}`].filter(Boolean));
}
const legacyBankAccountId = (account) => {
    const label = String(account?.name || account?.bankName || account?.institution || 'Conta bancária');
    return String(account?.id || `${label}-${account?.agency || ''}-${account?.accountNumber || ''}`);
};
async function resolveReceiptBankAccount(uid, membership, requestedId) {
    const db = admin.firestore(), direct = db.collection('bankAccounts').doc(requestedId), directSnapshot = await direct.get();
    if (directSnapshot.exists)
        return direct;
    const aliases = [...financialTenantAliases(uid, membership)], settingsDocs = new Map();
    for (const alias of aliases) {
        const byId = await db.collection('financialSettings').doc(alias).get().catch(() => null);
        if (byId?.exists)
            settingsDocs.set(byId.id, byId);
        const byCompany = await db.collection('financialSettings').where('companyId', '==', alias).limit(10).get().catch(() => null);
        byCompany?.docs.forEach(snapshot => settingsDocs.set(snapshot.id, snapshot));
    }
    const legacyAccount = [...settingsDocs.values()].flatMap(snapshot => Array.isArray(snapshot.data()?.bankAccounts) ? snapshot.data().bankAccounts : []).find(account => legacyBankAccountId(account) === requestedId);
    if (!legacyAccount)
        return direct;
    const migratedId = `legacy-${Buffer.from(requestedId).toString('base64url').slice(0, 120)}`, migrated = db.collection('bankAccounts').doc(migratedId), now = new Date().toISOString();
    await migrated.set({
        ...legacyAccount,
        companyId: membership.companyId,
        name: String(legacyAccount.name || legacyAccount.bankName || legacyAccount.institution || 'Conta bancária'),
        institution: String(legacyAccount.institution || legacyAccount.bankName || legacyAccount.name || 'Instituição financeira'),
        type: String(legacyAccount.type || 'checking'),
        holderName: String(legacyAccount.holderName || legacyAccount.holder || ''),
        initialBalanceCents: Number(legacyAccount.initialBalanceCents || 0),
        currentBalanceCents: Number(legacyAccount.currentBalanceCents ?? legacyAccount.balanceCents ?? legacyAccount.initialBalanceCents ?? 0),
        blockedBalanceCents: Number(legacyAccount.blockedBalanceCents || 0),
        creditLimitCents: Number(legacyAccount.creditLimitCents || 0),
        status: String(legacyAccount.status || 'active'),
        legacySourceId: requestedId,
        migratedAt: now,
        updatedAt: now,
        updatedBy: uid,
        createdAt: String(legacyAccount.createdAt || now),
        createdBy: String(legacyAccount.createdBy || uid),
        version: Number(legacyAccount.version || 1),
    }, { merge: true });
    return migrated;
}
async function requireFinancialPermission(membership, permission) {
    const role = String(membership.role || '').toLocaleLowerCase('pt-BR');
    if (['proprietário', 'proprietario', 'owner', 'administrador', 'administrator'].includes(role))
        return;
    const configured = await admin.firestore().collection('financialConfigurationItems').where('companyId', '==', membership.companyId).where('section', '==', 'permissions').get();
    const rule = configured.docs.map(item => item.data()).find(item => String(item.data?.role || '').toLocaleLowerCase('pt-BR') === role && item.status === 'active');
    const defaults = { financeiro: ['viewBankAccounts', 'viewBalances', 'createBankAccount', 'editBankAccount', 'inactivateBankAccount', 'transferBetweenAccounts', 'adjustBalance', 'importStatement', 'exportMovements', 'viewCostCenters', 'createCostCenter', 'editCostCenter', 'inactivateCostCenter', 'reorganizeCostCenters', 'defineCostCenterBudget', 'allocateCostCenters', 'viewFinancialResults', 'viewProjects', 'createProject', 'editProject', 'completeProject', 'cancelProject', 'reopenProject', 'linkProjectFinancials', 'viewProjectCosts', 'viewProjectMargin', 'manageProjectTeam', 'viewCashFlow', 'createIncome', 'createExpense', 'settleIncome', 'settleExpense', 'reverseTransaction', 'renegotiateTransaction', 'importTransactions', 'exportTransactions'], financial: ['viewBankAccounts', 'viewBalances', 'createBankAccount', 'editBankAccount', 'inactivateBankAccount', 'transferBetweenAccounts', 'adjustBalance', 'importStatement', 'exportMovements', 'viewCostCenters', 'createCostCenter', 'editCostCenter', 'inactivateCostCenter', 'reorganizeCostCenters', 'defineCostCenterBudget', 'allocateCostCenters', 'viewFinancialResults', 'viewProjects', 'createProject', 'editProject', 'completeProject', 'cancelProject', 'reopenProject', 'linkProjectFinancials', 'viewProjectCosts', 'viewProjectMargin', 'manageProjectTeam', 'viewCashFlow', 'createIncome', 'createExpense', 'settleIncome', 'settleExpense', 'reverseTransaction', 'renegotiateTransaction', 'importTransactions', 'exportTransactions'] };
    if (['financeiro', 'financial'].includes(role) && ['viewCollections', 'createCollection', 'editCollection', 'receiveCollection', 'sendCollection', 'manageCollectionEvents', 'cancelCollection'].includes(permission))
        return;
    if (['financeiro', 'financial'].includes(role) && ['viewFiscalDocuments', 'createFiscalDocument', 'editFiscalDocument', 'cancelFiscalDocument', 'sendFiscalDocument'].includes(permission))
        return;
    if (rule?.data?.[permission] === true || defaults[role]?.includes(permission))
        return;
    throw new functions.https.HttpsError('permission-denied', 'Seu perfil não possui esta permissão financeira.');
}
const maskBankValue = (value, visible = 4) => value ? `${'*'.repeat(Math.max(0, value.length - visible))}${value.slice(-visible)}` : '';
exports.mutateBankAccount = functions.https.onCall(async (payload, context) => {
    if (!context.auth)
        throw new functions.https.HttpsError('unauthenticated', 'Faça login para continuar.');
    const action = String(payload?.action || '');
    if (!['create', 'update', 'inactivate'].includes(action))
        throw new functions.https.HttpsError('invalid-argument', 'Ação inválida.');
    const membership = await financialMembership(context.auth.uid);
    await requireFinancialPermission(membership, action === 'create' ? 'createBankAccount' : action === 'update' ? 'editBankAccount' : 'inactivateBankAccount');
    const input = cleanFinancialValue(payload?.value || {});
    const id = payload?.id ? String(payload.id) : undefined;
    const reference = id ? admin.firestore().collection('bankAccounts').doc(id) : admin.firestore().collection('bankAccounts').doc();
    if (action !== 'inactivate' && (!String(input.name || '').trim() || !String(input.institution || '').trim()))
        throw new functions.https.HttpsError('invalid-argument', 'Informe o nome e a instituição.');
    if (action === 'update' && id) {
        const movements = await admin.firestore().collection('financialTransactions').where('companyId', '==', membership.companyId).where('bankAccountId', '==', id).limit(100).get();
        const first = movements.docs.map(x => String(x.data().date || '')).filter(Boolean).sort()[0];
        if (first && String(input.initialBalanceDate || '') > first)
            throw new functions.https.HttpsError('failed-precondition', 'O saldo inicial não pode ter data posterior à primeira movimentação.');
    }
    await admin.firestore().runTransaction(async (transaction) => {
        const secretReference = admin.firestore().collection('bankAccountSecrets').doc(reference.id);
        const [snapshot, secretSnapshot] = await Promise.all([transaction.get(reference), transaction.get(secretReference)]);
        const before = snapshot.exists ? snapshot.data() || null : null;
        if (action !== 'create' && !snapshot.exists)
            throw new functions.https.HttpsError('not-found', 'Conta não encontrada.');
        if (before && before.companyId !== membership.companyId)
            throw new functions.https.HttpsError('permission-denied', 'Conta pertence a outra empresa.');
        const now = new Date().toISOString();
        if (action === 'inactivate') {
            const after = { ...before, status: 'inactive', updatedAt: now, updatedBy: context.auth.uid, version: Number(before?.version || 0) + 1 };
            transaction.set(reference, after);
            const audit = admin.firestore().collection('financialAuditLogs').doc();
            transaction.set(audit, { companyId: membership.companyId, action: 'inactivate', entityType: 'bankAccount', entityId: reference.id, userId: context.auth.uid, createdAt: now, before, after });
            return;
        }
        const previousSecret = secretSnapshot.data() || {};
        const receivedAccount = String(input.accountNumber || '');
        const receivedDocument = String(input.holderDocument || '');
        const accountNumber = receivedAccount.includes('*') ? String(previousSecret.accountNumber || '') : receivedAccount;
        const holderDocument = receivedDocument.includes('*') ? String(previousSecret.holderDocument || '') : receivedDocument;
        const publicValue = { ...input, accountNumber: maskBankValue(accountNumber), holderDocument: maskBankValue(holderDocument), companyId: membership.companyId, currentBalanceCents: snapshot.exists ? Number(before?.currentBalanceCents || 0) : Number(input.initialBalanceCents || 0), updatedAt: now, updatedBy: context.auth.uid, version: Number(before?.version || 0) + 1, ...(!snapshot.exists ? { createdAt: now, createdBy: context.auth.uid } : {}) };
        transaction.set(reference, publicValue, { merge: false });
        transaction.set(secretReference, { companyId: membership.companyId, accountNumber, holderDocument, updatedAt: now, updatedBy: context.auth.uid }, { merge: true });
        if (!snapshot.exists && Number(input.initialBalanceCents || 0) !== 0) {
            const movement = admin.firestore().collection('financialTransactions').doc();
            transaction.set(movement, { companyId: membership.companyId, bankAccountId: reference.id, kind: 'balanceAdjustment', description: 'Saldo inicial', amount: 0, amountCents: Number(input.initialBalanceCents), date: String(input.initialBalanceDate), status: 'completed', reconciled: true, dreImpact: false, createdAt: now, createdBy: context.auth.uid });
        }
        const audit = admin.firestore().collection('financialAuditLogs').doc();
        transaction.set(audit, { companyId: membership.companyId, action: snapshot.exists ? 'update' : 'create', entityType: 'bankAccount', entityId: reference.id, userId: context.auth.uid, createdAt: now, before, after: publicValue });
    });
    return { id: reference.id };
});
exports.mutateCollection = functions.https.onCall(async (payload, context) => {
    if (!context.auth)
        throw new functions.https.HttpsError('unauthenticated', 'Faça login para continuar.');
    const membership = await financialMembership(context.auth.uid), action = String(payload?.action || ''), id = payload?.id ? String(payload.id) : '', input = cleanFinancialValue(payload?.value || {});
    if (!['create', 'update'].includes(action))
        throw new functions.https.HttpsError('invalid-argument', 'Ação inválida.');
    await requireFinancialPermission(membership, action === 'create' ? 'createCollection' : 'editCollection');
    const gross = Number(input.originalAmountCents), discount = Number(input.discountCents || 0), interest = Number(input.interestCents || 0), fine = Number(input.fineCents || 0), net = gross - discount + interest + fine;
    if (!String(input.description || '').trim() || !String(input.organizationName || '').trim() || !String(input.dueDate || '') || !Number.isSafeInteger(gross) || gross <= 0 || net < 0)
        throw new functions.https.HttpsError('invalid-argument', 'Descrição, cliente, vencimento e valor são obrigatórios.');
    const now = new Date().toISOString(), userId = context.auth.uid;
    if (action === 'update' && id.startsWith('legacy:')) {
        const [, clientId, billingId] = id.split(':');
        if (!clientId || billingId === undefined)
            throw new functions.https.HttpsError('invalid-argument', 'Identificador legado inválido.');
        const clientRef = admin.firestore().collection('clients').doc(clientId), clientSnap = await clientRef.get(), client = clientSnap.data();
        if (!clientSnap.exists || !financialTenantAliases(userId, membership).has(String(client?.companyId || '')))
            throw new functions.https.HttpsError('not-found', 'Cobrança não encontrada.');
        const matches = (billing, index) => String(billing?.id || index) === billingId || String(billing?.number || '').replace(/^COB-/i, '') === billingId.replace(/^COB-/i, '');
        let before = null, matched = false;
        const cobrancas = (Array.isArray(client?.cobrancas) ? client.cobrancas : []).map((billing, index) => {
            if (!matches(billing, index))
                return billing;
            matched = true;
            before = billing;
            const received = billing.status === 'received';
            return { ...billing, id: billing.id || billingId, number: String(input.number || billing.number || billingId), title: String(input.description || billing.title || ''), dueDate: String(input.dueDate), date: String(input.issueDate || billing.date || now), value: received ? Number(billing.value || 0) : gross / 100, status: received ? 'received' : String(input.status || billing.status || 'sent'), solutionSelect: String(input.contractName || billing.solutionSelect || ''), invoiceNumber: String(input.invoiceNumber || ''), paymentMethod: String(input.paymentMethodName || ''), notes: String(input.notes || ''), attachmentUrl: Array.isArray(input.attachmentUrls) ? input.attachmentUrls[0] || '' : billing.attachmentUrl || '', senderCompanyId: String(input.issuerCompanyId || billing.senderCompanyId || ''), senderCompany: String(input.issuerCompanyName || billing.senderCompany || ''), updatedAt: now, updatedBy: userId };
        });
        if (!matched)
            throw new functions.https.HttpsError('not-found', 'Cobrança não encontrada.');
        const batch = admin.firestore().batch();
        batch.update(clientRef, { cobrancas, updatedAt: now, updatedBy: userId });
        const mirrors = await admin.firestore().collection('collections').where('originId', '==', clientId).get();
        mirrors.docs.forEach(mirror => {
            const current = mirror.data(), number = String(current.number || '').replace(/^COB-/i, '');
            if (current.companyId !== membership.companyId || (number !== billingId.replace(/^COB-/i, '') && String(current.legacyBillingId || '') !== billingId))
                return;
            const received = current.status === 'received';
            batch.update(mirror.ref, { ...input, companyId: membership.companyId, ...(received ? { originalAmountCents: Number(current.originalAmountCents || 0), discountCents: Number(current.discountCents || 0), interestCents: Number(current.interestCents || 0), fineCents: Number(current.fineCents || 0), receivedAmountCents: Number(current.receivedAmountCents || 0), balanceAmountCents: Number(current.balanceAmountCents || 0), status: 'received', bankAccountId: current.bankAccountId || '', bankAccountName: current.bankAccountName || '' } : { receivedAmountCents: Number(current.receivedAmountCents || 0), balanceAmountCents: Math.max(0, net - Number(current.receivedAmountCents || 0)) }), updatedAt: now, updatedBy: userId, version: Number(current.version || 0) + 1 });
        });
        batch.set(admin.firestore().collection('financialAuditLogs').doc(), { companyId: membership.companyId, action: 'update', entityType: 'collection', entityId: id, userId, createdAt: now, before, after: input, legacy: true });
        await batch.commit();
        return { id };
    }
    const ref = id ? admin.firestore().collection('collections').doc(id) : admin.firestore().collection('collections').doc();
    await admin.firestore().runTransaction(async (tx) => { const snap = await tx.get(ref), before = snap.exists ? snap.data() : null; if (action === 'update' && (!snap.exists || before?.companyId !== membership.companyId))
        throw new functions.https.HttpsError('not-found', 'Cobrança não encontrada.'); const received = Number(before?.receivedAmountCents || 0), receivedLock = before?.status === 'received', after = { ...input, companyId: membership.companyId, number: String(input.number || `COB-${Date.now()}`), receivedAmountCents: received, balanceAmountCents: Math.max(0, net - received), originType: String(input.originType || 'manual'), attachmentUrls: Array.isArray(input.attachmentUrls) ? input.attachmentUrls : [], status: String(input.status || 'draft'), createdAt: before?.createdAt || now, createdBy: before?.createdBy || userId, updatedAt: now, updatedBy: userId, version: Number(before?.version || 0) + 1, ...(receivedLock ? { originalAmountCents: Number(before?.originalAmountCents || 0), discountCents: Number(before?.discountCents || 0), interestCents: Number(before?.interestCents || 0), fineCents: Number(before?.fineCents || 0), receivedAmountCents: Number(before?.receivedAmountCents || 0), balanceAmountCents: Number(before?.balanceAmountCents || 0), status: 'received', bankAccountId: before?.bankAccountId || '', bankAccountName: before?.bankAccountName || '', receivedAt: before?.receivedAt || null } : {}) }; tx.set(ref, after, { merge: false }); const event = admin.firestore().collection('collectionEvents').doc(); tx.set(event, { companyId: membership.companyId, collectionId: ref.id, type: before ? 'updated' : 'created', description: receivedLock ? 'Dados cadastrais da cobrança recebida atualizados' : before ? 'Cobrança atualizada' : 'Cobrança criada', eventDate: now, createdAt: now, createdBy: userId }); tx.set(admin.firestore().collection('financialAuditLogs').doc(), { companyId: membership.companyId, action, entityType: 'collection', entityId: ref.id, userId, createdAt: now, before, after }); });
    return { id: ref.id };
});
exports.receiveCollection = functions.https.onCall(async (payload, context) => { if (!context.auth)
    throw new functions.https.HttpsError('unauthenticated', 'Faça login para continuar.'); const membership = await financialMembership(context.auth.uid); await requireFinancialPermission(membership, 'receiveCollection'); const id = String(payload?.id || ''), requestedBankId = String(payload?.bankAccountId || ''), amount = Number(payload?.amountCents), key = String(payload?.idempotencyKey || ''), authorization = String(payload?.authorizationReason || '').trim(); if (!id || id.startsWith('legacy:') || !requestedBankId || !key || !Number.isSafeInteger(amount) || amount <= 0)
    throw new functions.https.HttpsError('invalid-argument', 'Recebimento inválido.'); const ref = admin.firestore().collection('collections').doc(id), bank = await resolveReceiptBankAccount(context.auth.uid, membership, requestedBankId), bankId = bank.id, marker = admin.firestore().collection('idempotencyKeys').doc(`${membership.companyId}_collectionReceipt_${key}`), tenantAliases = financialTenantAliases(context.auth.uid, membership); await admin.firestore().runTransaction(async (tx) => { const [done, snap, bankSnap] = await Promise.all([tx.get(marker), tx.get(ref), tx.get(bank)]); if (done.exists)
    return; const bankCompanyId = String(bankSnap.data()?.companyId || ''); if (!snap.exists || snap.data()?.companyId !== membership.companyId || !bankSnap.exists || !tenantAliases.has(bankCompanyId))
    throw new functions.https.HttpsError('not-found', 'Cobrança ou conta não encontrada.'); const before = snap.data(), balance = Number(before.balanceAmountCents || 0); if (['cancelled', 'renegotiated'].includes(before.status))
    throw new functions.https.HttpsError('failed-precondition', 'Esta cobrança não aceita recebimentos.'); if (amount > balance && !authorization)
    throw new functions.https.HttpsError('failed-precondition', 'O recebimento não pode exceder o saldo sem autorização justificada.'); const applied = Math.min(amount, balance), received = Number(before.receivedAmountCents || 0) + applied, remaining = Math.max(0, balance - applied), now = new Date().toISOString(), date = String(payload?.date || now.slice(0, 10)), status = remaining === 0 ? 'received' : 'partiallyReceived'; tx.update(ref, { receivedAmountCents: received, balanceAmountCents: remaining, status, bankAccountId: bankId, bankAccountName: bankSnap.data().name, updatedAt: now, updatedBy: context.auth.uid, version: Number(before.version || 0) + 1 }); tx.update(bank, { companyId: membership.companyId, currentBalanceCents: Number(bankSnap.data().currentBalanceCents || 0) + amount, updatedAt: now, updatedBy: context.auth.uid, version: Number(bankSnap.data().version || 0) + 1 }); const movement = admin.firestore().collection('financialTransactions').doc(); tx.set(movement, { companyId: membership.companyId, collectionId: id, kind: 'income', description: `Recebimento: ${before.description}`, grossAmountCents: amount, netAmountCents: amount, settledAmountCents: amount, balanceAmountCents: 0, date, dueDate: date, competence: date.slice(0, 7), bankAccountId: bankId, bankAccountName: bankSnap.data().name, status: 'received', originType: 'collection', originId: id, organizationId: before.organizationId || null, organizationName: before.organizationName, contractId: before.contractId || null, projectId: before.projectId || null, costCenterId: before.costCenterId || null, dreImpact: true, reconciled: false, createdAt: now, updatedAt: now, createdBy: context.auth.uid, updatedBy: context.auth.uid, version: 1 }); tx.set(admin.firestore().collection('collectionEvents').doc(), { companyId: membership.companyId, collectionId: id, type: 'receipt', description: remaining === 0 ? 'Recebimento total registrado' : 'Recebimento parcial registrado', amountCents: amount, eventDate: date, responsibleId: context.auth.uid, createdAt: now, createdBy: context.auth.uid }); tx.set(marker, { companyId: membership.companyId, type: 'collectionReceipt', entityId: movement.id, createdAt: now }); tx.set(admin.firestore().collection('financialAuditLogs').doc(), { companyId: membership.companyId, action: 'receive', entityType: 'collection', entityId: id, userId: context.auth.uid, createdAt: now, before: { receivedAmountCents: before.receivedAmountCents, balanceAmountCents: balance, bankAccountCompanyId: bankCompanyId }, after: { receivedAmountCents: received, balanceAmountCents: remaining, status, authorization, bankAccountCompanyId: membership.companyId } }); }); return { id }; });
exports.addCollectionEvent = functions.https.onCall(async (payload, context) => { if (!context.auth)
    throw new functions.https.HttpsError('unauthenticated', 'Faça login para continuar.'); const membership = await financialMembership(context.auth.uid); await requireFinancialPermission(membership, 'manageCollectionEvents'); const id = String(payload?.id || ''), type = String(payload?.type || ''), description = String(payload?.description || '').trim(), ref = admin.firestore().collection('collections').doc(id), snap = await ref.get(); if (!snap.exists || snap.data()?.companyId !== membership.companyId || !description)
    throw new functions.https.HttpsError('invalid-argument', 'Evento inválido.'); const now = new Date().toISOString(), event = admin.firestore().collection('collectionEvents').doc(); await event.set({ companyId: membership.companyId, collectionId: id, type, description, eventDate: String(payload?.eventDate || now), responsibleId: String(payload?.responsibleId || context.auth.uid), responsibleName: String(payload?.responsibleName || ''), amountCents: Number(payload?.amountCents || 0), attachmentUrl: String(payload?.attachmentUrl || ''), createdAt: now, createdBy: context.auth.uid }); return { id: event.id }; });
exports.commandCollection = functions.https.onCall(async (payload, context) => {
    if (!context.auth)
        throw new functions.https.HttpsError('unauthenticated', 'Faça login para continuar.');
    const membership = await financialMembership(context.auth.uid), id = String(payload?.id || ''), action = String(payload?.action || ''), reason = String(payload?.reason || '').trim();
    if (!id || !['send', 'renegotiate', 'cancel', 'secondCopy', 'delete'].includes(action))
        throw new functions.https.HttpsError('invalid-argument', 'Comando inválido.');
    await requireFinancialPermission(membership, action === 'cancel' || action === 'delete' ? 'cancelCollection' : 'sendCollection');
    if (['cancel', 'renegotiate'].includes(action) && !reason)
        throw new functions.https.HttpsError('invalid-argument', 'Informe o motivo.');
    const now = new Date().toISOString(), userId = context.auth.uid, deleteReason = reason || 'Exclusão solicitada pelo usuário.';
    const deletedFields = { status: 'cancelled', deletedAt: now, deletedBy: userId, cancellationReason: deleteReason, updatedAt: now, updatedBy: userId };
    const billingMatches = (billing, index, billingId) => String(billing?.id || index) === billingId || String(billing?.number || '').replace(/^COB-/i, '') === billingId.replace(/^COB-/i, '');
    if (action === 'delete') {
        const batch = admin.firestore().batch();
        let before = null;
        if (id.startsWith('legacy:')) {
            const [, clientId, billingId] = id.split(':');
            if (!clientId || billingId === undefined)
                throw new functions.https.HttpsError('invalid-argument', 'Identificador legado inválido.');
            const clientRef = admin.firestore().collection('clients').doc(clientId), clientSnap = await clientRef.get(), client = clientSnap.data();
            if (!clientSnap.exists || !financialTenantAliases(userId, membership).has(String(client?.companyId || '')))
                throw new functions.https.HttpsError('not-found', 'Cobrança não encontrada.');
            let matched = false;
            const cobrancas = (Array.isArray(client?.cobrancas) ? client.cobrancas : []).map((billing, index) => {
                if (!billingMatches(billing, index, billingId))
                    return billing;
                matched = true;
                before = billing;
                return { ...billing, ...deletedFields };
            });
            if (!matched)
                throw new functions.https.HttpsError('not-found', 'Cobrança não encontrada.');
            batch.update(clientRef, { cobrancas, updatedAt: now, updatedBy: userId });
            const mirrors = await admin.firestore().collection('collections').where('originId', '==', clientId).get();
            mirrors.docs.forEach(mirror => {
                const value = mirror.data(), number = String(value.number || '').replace(/^COB-/i, '');
                if (value.companyId === membership.companyId && (number === billingId.replace(/^COB-/i, '') || String(value.legacyBillingId || '') === billingId))
                    batch.update(mirror.ref, { ...deletedFields, version: Number(value.version || 0) + 1 });
            });
        }
        else {
            const ref = admin.firestore().collection('collections').doc(id), snap = await ref.get();
            before = snap.data();
            if (!snap.exists || before?.companyId !== membership.companyId)
                throw new functions.https.HttpsError('not-found', 'Cobrança não encontrada.');
            batch.update(ref, { ...deletedFields, version: Number(before.version || 0) + 1 });
            if (before.originType === 'officialBilling' && before.originId) {
                const clientRef = admin.firestore().collection('clients').doc(String(before.originId)), clientSnap = await clientRef.get(), client = clientSnap.data();
                if (clientSnap.exists && financialTenantAliases(userId, membership).has(String(client?.companyId || ''))) {
                    const billingId = String(before.legacyBillingId || before.number || '').replace(/^COB-/i, '');
                    const cobrancas = (Array.isArray(client?.cobrancas) ? client.cobrancas : []).map((billing, index) => billingMatches(billing, index, billingId) ? { ...billing, ...deletedFields } : billing);
                    batch.update(clientRef, { cobrancas, updatedAt: now, updatedBy: userId });
                }
            }
        }
        batch.set(admin.firestore().collection('collectionEvents').doc(), { companyId: membership.companyId, collectionId: id, type: 'deleted', description: 'Cobrança excluída', eventDate: now, createdAt: now, createdBy: userId });
        batch.set(admin.firestore().collection('financialAuditLogs').doc(), { companyId: membership.companyId, action: 'delete', entityType: 'collection', entityId: id, userId, createdAt: now, before, after: { ...deletedFields } });
        await batch.commit();
        return { id };
    }
    const ref = admin.firestore().collection('collections').doc(id);
    await admin.firestore().runTransaction(async (tx) => { const snap = await tx.get(ref); if (!snap.exists || snap.data()?.companyId !== membership.companyId)
        throw new functions.https.HttpsError('not-found', 'Cobrança não encontrada.'); const before = snap.data(); if (before.status === 'received' && action !== 'secondCopy')
        throw new functions.https.HttpsError('failed-precondition', 'Cobrança recebida não pode ser alterada.'); const status = action === 'send' ? 'sent' : action === 'cancel' ? 'cancelled' : action === 'renegotiate' ? 'renegotiated' : before.status; tx.update(ref, { status, updatedAt: now, updatedBy: userId, version: Number(before.version || 0) + 1, ...(action === 'cancel' ? { cancellationReason: reason } : {}), ...(action === 'renegotiate' ? { renegotiationReason: reason } : {}) }); tx.set(admin.firestore().collection('collectionEvents').doc(), { companyId: membership.companyId, collectionId: id, type: action === 'secondCopy' ? 'sent' : action, description: action === 'secondCopy' ? 'Segunda via gerada' : reason || 'Cobrança enviada', eventDate: now, createdAt: now, createdBy: userId }); tx.set(admin.firestore().collection('financialAuditLogs').doc(), { companyId: membership.companyId, action, entityType: 'collection', entityId: id, userId, createdAt: now, before, after: { status, reason } }); });
    return { id };
});
exports.transferBetweenBankAccounts = functions.https.onCall(async (payload, context) => { if (!context.auth)
    throw new functions.https.HttpsError('unauthenticated', 'Faça login para continuar.'); const membership = await financialMembership(context.auth.uid); await requireFinancialPermission(membership, 'transferBetweenAccounts'); const sourceId = String(payload?.sourceAccountId || ''), destinationId = String(payload?.destinationAccountId || ''), key = String(payload?.idempotencyKey || ''); const amountCents = Number(payload?.amountCents); if (!sourceId || !destinationId || sourceId === destinationId || !key || !Number.isSafeInteger(amountCents) || amountCents <= 0)
    throw new functions.https.HttpsError('invalid-argument', 'Transferência inválida.'); const source = admin.firestore().collection('bankAccounts').doc(sourceId), destination = admin.firestore().collection('bankAccounts').doc(destinationId), idempotency = admin.firestore().collection('idempotencyKeys').doc(`${membership.companyId}_bankTransfer_${key}`), transfer = admin.firestore().collection('bankTransfers').doc(); await admin.firestore().runTransaction(async (tx) => { const [existing, sourceSnap, destinationSnap] = await Promise.all([tx.get(idempotency), tx.get(source), tx.get(destination)]); if (existing.exists)
    return; if (!sourceSnap.exists || !destinationSnap.exists)
    throw new functions.https.HttpsError('not-found', 'Conta não encontrada.'); const from = sourceSnap.data(), to = destinationSnap.data(); if (from.companyId !== membership.companyId || to.companyId !== membership.companyId)
    throw new functions.https.HttpsError('permission-denied', 'Conta pertence a outra empresa.'); if (from.status !== 'active' || to.status !== 'active')
    throw new functions.https.HttpsError('failed-precondition', 'As duas contas devem estar ativas.'); if (Number(from.currentBalanceCents || 0) + Number(from.creditLimitCents || 0) < amountCents)
    throw new functions.https.HttpsError('failed-precondition', 'Saldo e limite insuficientes.'); const now = new Date().toISOString(), date = String(payload?.date || now.slice(0, 10)), description = String(payload?.description || 'Transferência entre contas'); tx.update(source, { currentBalanceCents: Number(from.currentBalanceCents || 0) - amountCents, updatedAt: now, updatedBy: context.auth.uid, version: Number(from.version || 0) + 1 }); tx.update(destination, { currentBalanceCents: Number(to.currentBalanceCents || 0) + amountCents, updatedAt: now, updatedBy: context.auth.uid, version: Number(to.version || 0) + 1 }); const common = { companyId: membership.companyId, transferId: transfer.id, amount: 0, amountCents, date, description, status: 'completed', reconciled: false, dreImpact: false, createdAt: now, createdBy: context.auth.uid }; tx.set(admin.firestore().collection('financialTransactions').doc(), { ...common, bankAccountId: sourceId, relatedBankAccountId: destinationId, kind: 'transferOut' }); tx.set(admin.firestore().collection('financialTransactions').doc(), { ...common, bankAccountId: destinationId, relatedBankAccountId: sourceId, kind: 'transferIn' }); tx.set(transfer, { ...common, sourceAccountId: sourceId, destinationAccountId: destinationId, receiptUrl: String(payload?.receiptUrl || ''), notes: String(payload?.notes || '') }); tx.set(idempotency, { companyId: membership.companyId, type: 'bankTransfer', entityId: transfer.id, createdAt: now }); tx.set(admin.firestore().collection('financialAuditLogs').doc(), { companyId: membership.companyId, action: 'transfer', entityType: 'bankTransfer', entityId: transfer.id, userId: context.auth.uid, createdAt: now, before: null, after: { sourceAccountId: sourceId, destinationAccountId: destinationId, amountCents, date } }); }); return { id: transfer.id }; });
exports.adjustBankAccountBalance = functions.https.onCall(async (payload, context) => { if (!context.auth)
    throw new functions.https.HttpsError('unauthenticated', 'Faça login para continuar.'); const membership = await financialMembership(context.auth.uid); await requireFinancialPermission(membership, 'adjustBalance'); const id = String(payload?.accountId || ''), amountCents = Number(payload?.amountCents), reason = String(payload?.reason || '').trim(); if (!id || !reason || !Number.isSafeInteger(amountCents) || amountCents === 0)
    throw new functions.https.HttpsError('invalid-argument', 'Ajuste inválido ou sem motivo.'); const account = admin.firestore().collection('bankAccounts').doc(id); await admin.firestore().runTransaction(async (tx) => { const snap = await tx.get(account); if (!snap.exists || snap.data()?.companyId !== membership.companyId)
    throw new functions.https.HttpsError('not-found', 'Conta não encontrada.'); const before = snap.data(), now = new Date().toISOString(), afterBalance = Number(before.currentBalanceCents || 0) + amountCents; tx.update(account, { currentBalanceCents: afterBalance, updatedAt: now, updatedBy: context.auth.uid, version: Number(before.version || 0) + 1 }); tx.set(admin.firestore().collection('financialTransactions').doc(), { companyId: membership.companyId, bankAccountId: id, kind: 'balanceAdjustment', description: 'Ajuste manual de saldo', amount: 0, amountCents, date: String(payload?.date || now.slice(0, 10)), status: 'completed', reconciled: false, dreImpact: false, adjustmentReason: reason, createdAt: now, createdBy: context.auth.uid }); tx.set(admin.firestore().collection('financialAuditLogs').doc(), { companyId: membership.companyId, action: 'balanceAdjustment', entityType: 'bankAccount', entityId: id, userId: context.auth.uid, createdAt: now, before: { currentBalanceCents: before.currentBalanceCents }, after: { currentBalanceCents: afterBalance, amountCents, reason } }); }); return { id }; });
exports.mutateCostCenter = functions.https.onCall(async (payload, context) => {
    if (!context.auth)
        throw new functions.https.HttpsError('unauthenticated', 'Faça login para continuar.');
    const membership = await financialMembership(context.auth.uid), action = String(payload?.action || '');
    const permission = action === 'create' ? 'createCostCenter' : action === 'update' ? 'editCostCenter' : action === 'inactivate' ? 'inactivateCostCenter' : 'reorganizeCostCenters';
    await requireFinancialPermission(membership, permission);
    if (!['create', 'update', 'inactivate', 'reparent'].includes(action))
        throw new functions.https.HttpsError('invalid-argument', 'Ação inválida.');
    const id = payload?.id ? String(payload.id) : undefined, reference = id ? admin.firestore().collection('costCenters').doc(id) : admin.firestore().collection('costCenters').doc(), input = cleanFinancialValue(payload?.value || {});
    const all = await admin.firestore().collection('costCenters').where('companyId', '==', membership.companyId).get(), centers = all.docs.map(x => ({ id: x.id, ...x.data() }));
    const requestedParent = action === 'reparent' ? (payload?.parentId ? String(payload.parentId) : null) : (input.parentId ? String(input.parentId) : null);
    if (requestedParent === reference.id)
        throw new functions.https.HttpsError('failed-precondition', 'Um centro não pode ser pai de si mesmo.');
    if (requestedParent) {
        let cursor = requestedParent;
        const visited = new Set();
        while (cursor) {
            if (cursor === reference.id)
                throw new functions.https.HttpsError('failed-precondition', 'A alteração criaria um ciclo na hierarquia.');
            if (visited.has(cursor))
                throw new functions.https.HttpsError('failed-precondition', 'A hierarquia existente possui um ciclo.');
            visited.add(cursor);
            const parent = centers.find((x) => x.id === cursor);
            if (!parent)
                throw new functions.https.HttpsError('not-found', 'Centro de custo pai não encontrado.');
            cursor = parent.parentId || null;
        }
    }
    await admin.firestore().runTransaction(async (tx) => { const snapshot = await tx.get(reference), before = snapshot.exists ? snapshot.data() || null : null; if (action !== 'create' && !snapshot.exists)
        throw new functions.https.HttpsError('not-found', 'Centro de custo não encontrado.'); if (before && before.companyId !== membership.companyId)
        throw new functions.https.HttpsError('permission-denied', 'Registro pertence a outra empresa.'); const now = new Date().toISOString(); let after; if (action === 'inactivate')
        after = { ...before, status: 'inactive', updatedAt: now, updatedBy: context.auth.uid, version: Number(before?.version || 0) + 1 };
    else if (action === 'reparent')
        after = { ...before, parentId: requestedParent, updatedAt: now, updatedBy: context.auth.uid, version: Number(before?.version || 0) + 1 };
    else {
        if (!String(input.code || '').trim() || !String(input.name || '').trim() || !Number.isSafeInteger(Number(input.budgetCents)))
            throw new functions.https.HttpsError('invalid-argument', 'Código, nome e orçamento são obrigatórios.');
        after = { ...input, parentId: requestedParent, companyId: membership.companyId, updatedAt: now, updatedBy: context.auth.uid, version: Number(before?.version || 0) + 1, ...(!snapshot.exists ? { createdAt: now, createdBy: context.auth.uid } : {}) };
    } tx.set(reference, after, { merge: false }); tx.set(admin.firestore().collection('financialAuditLogs').doc(), { companyId: membership.companyId, action, entityType: 'costCenter', entityId: reference.id, userId: context.auth.uid, createdAt: now, before, after }); });
    return { id: reference.id };
});
exports.allocateFinancialTransaction = functions.https.onCall(async (payload, context) => { if (!context.auth)
    throw new functions.https.HttpsError('unauthenticated', 'Faça login para continuar.'); const membership = await financialMembership(context.auth.uid); await requireFinancialPermission(membership, 'allocateCostCenters'); const transactionId = String(payload?.transactionId || ''), parts = Array.isArray(payload?.allocations) ? payload.allocations : []; if (!transactionId || !parts.length || parts.reduce((s, x) => s + Number(x.percentageBasisPoints || 0), 0) !== 10000)
    throw new functions.https.HttpsError('invalid-argument', 'O rateio deve fechar exatamente em 100%.'); const transactionRef = admin.firestore().collection('financialTransactions').doc(transactionId), existing = await admin.firestore().collection('financialAllocations').where('companyId', '==', membership.companyId).where('transactionId', '==', transactionId).get(); await admin.firestore().runTransaction(async (tx) => { const movement = await tx.get(transactionRef); if (!movement.exists || movement.data()?.companyId !== membership.companyId)
    throw new functions.https.HttpsError('not-found', 'Lançamento não encontrado.'); const amountCents = Math.abs(Number(movement.data()?.amountCents || Math.round(Number(movement.data()?.amount || 0) * 100))); if (!Number.isSafeInteger(amountCents))
    throw new functions.https.HttpsError('failed-precondition', 'O lançamento não possui valor monetário válido.'); const centerSnaps = await Promise.all(parts.map((x) => tx.get(admin.firestore().collection('costCenters').doc(String(x.costCenterId))))); if (centerSnaps.some(x => !x.exists || x.data()?.companyId !== membership.companyId || x.data()?.status !== 'active' || !x.data()?.allowsEntries))
    throw new functions.https.HttpsError('failed-precondition', 'Um centro selecionado está inativo ou não permite lançamentos.'); existing.docs.forEach(x => tx.delete(x.ref)); let allocated = 0; parts.forEach((part, index) => { const value = index === parts.length - 1 ? amountCents - allocated : Math.floor(amountCents * Number(part.percentageBasisPoints) / 10000); allocated += value; tx.set(admin.firestore().collection('financialAllocations').doc(), { companyId: membership.companyId, transactionId, costCenterId: String(part.costCenterId), percentageBasisPoints: Number(part.percentageBasisPoints), amountCents: value, createdAt: new Date().toISOString(), createdBy: context.auth.uid }); }); tx.update(transactionRef, { costCenterId: null, costCenterName: null, allocated: true, updatedAt: new Date().toISOString(), updatedBy: context.auth.uid }); tx.set(admin.firestore().collection('financialAuditLogs').doc(), { companyId: membership.companyId, action: 'allocate', entityType: 'financialTransaction', entityId: transactionId, userId: context.auth.uid, createdAt: new Date().toISOString(), before: { allocations: existing.docs.map(x => x.data()) }, after: { allocations: parts } }); }); return { id: transactionId }; });
exports.mutateFinancialProject = functions.https.onCall(async (payload, context) => {
    if (!context.auth)
        throw new functions.https.HttpsError('unauthenticated', 'Faça login para continuar.');
    const membership = await financialMembership(context.auth.uid), action = String(payload?.action || '');
    if (!['create', 'update', 'complete', 'cancel', 'reopen'].includes(action))
        throw new functions.https.HttpsError('invalid-argument', 'Ação inválida.');
    await requireFinancialPermission(membership, action === 'create' ? 'createProject' : action === 'update' ? 'editProject' : action === 'complete' ? 'completeProject' : action === 'cancel' ? 'cancelProject' : 'reopenProject');
    const id = payload?.id ? String(payload.id) : undefined, reference = id ? admin.firestore().collection('projects').doc(id) : admin.firestore().collection('projects').doc(), input = cleanFinancialValue(payload?.value || {}), members = Array.isArray(input.memberIds) ? input.memberIds.map(String) : [];
    if (action === 'cancel' && !String(payload?.reason || '').trim())
        throw new functions.https.HttpsError('invalid-argument', 'Informe a justificativa do cancelamento.');
    const existingMembers = id ? await admin.firestore().collection('projectMembers').where('companyId', '==', membership.companyId).where('projectId', '==', id).get() : null;
    await admin.firestore().runTransaction(async (tx) => { const snapshot = await tx.get(reference), before = snapshot.exists ? snapshot.data() || null : null; if (action !== 'create' && !snapshot.exists)
        throw new functions.https.HttpsError('not-found', 'Projeto não encontrado.'); if (before && before.companyId !== membership.companyId)
        throw new functions.https.HttpsError('permission-denied', 'Projeto pertence a outra empresa.'); if (action === 'update' && before?.status === 'completed')
        throw new functions.https.HttpsError('failed-precondition', 'Reabra o projeto antes de registrar alterações.'); const now = new Date().toISOString(); let after; if (action === 'complete')
        after = { ...before, status: 'completed', progressPercent: 100, completedAt: now, updatedAt: now, updatedBy: context.auth.uid, version: Number(before?.version || 0) + 1 };
    else if (action === 'cancel')
        after = { ...before, status: 'cancelled', cancellationReason: String(payload.reason).trim(), cancelledAt: now, updatedAt: now, updatedBy: context.auth.uid, version: Number(before?.version || 0) + 1 };
    else if (action === 'reopen')
        after = { ...before, status: 'active', completedAt: null, cancelledAt: null, cancellationReason: null, updatedAt: now, updatedBy: context.auth.uid, version: Number(before?.version || 0) + 1 };
    else {
        if (!String(input.code || '').trim() || !String(input.name || '').trim())
            throw new functions.https.HttpsError('invalid-argument', 'Código e nome são obrigatórios.');
        for (const key of ['budgetCents', 'expectedRevenueCents', 'expectedCostCents'])
            if (!Number.isSafeInteger(Number(input[key] || 0)))
                throw new functions.https.HttpsError('invalid-argument', 'Valores financeiros devem usar centavos inteiros.');
        after = { ...input, memberIds: members, expectedMarginCents: Number(input.expectedRevenueCents || 0) - Number(input.expectedCostCents || 0), companyId: membership.companyId, updatedAt: now, updatedBy: context.auth.uid, version: Number(before?.version || 0) + 1, ...(!snapshot.exists ? { createdAt: now, createdBy: context.auth.uid } : {}) };
    } tx.set(reference, after, { merge: false }); if (action === 'create' || action === 'update') {
        existingMembers?.docs.forEach(x => tx.delete(x.ref));
        members.forEach(userId => tx.set(admin.firestore().collection('projectMembers').doc(`${reference.id}_${userId}`), { companyId: membership.companyId, projectId: reference.id, userId, role: 'member', createdAt: now, createdBy: context.auth.uid }));
    } tx.set(admin.firestore().collection('financialAuditLogs').doc(), { companyId: membership.companyId, action, entityType: 'project', entityId: reference.id, userId: context.auth.uid, createdAt: now, before, after }); });
    return { id: reference.id };
});
const addPeriod = (date, index, recurrence) => { const value = new Date(`${date}T12:00:00Z`); if (recurrence === 'weekly')
    value.setUTCDate(value.getUTCDate() + index * 7);
else if (recurrence === 'annual')
    value.setUTCFullYear(value.getUTCFullYear() + index);
else
    value.setUTCMonth(value.getUTCMonth() + index); return value.toISOString().slice(0, 10); };
const splitCents = (total, count, index) => Math.floor(total / count) + (index < total % count ? 1 : 0);
exports.createCashFlowTransaction = functions.https.onCall(async (payload, context) => { if (!context.auth)
    throw new functions.https.HttpsError('unauthenticated', 'Faça login para continuar.'); const membership = await financialMembership(context.auth.uid), input = cleanFinancialValue(payload || {}), kind = String(input.kind || ''); await requireFinancialPermission(membership, kind === 'income' ? 'createIncome' : 'createExpense'); const gross = Number(input.grossAmountCents), interest = Number(input.interestCents || 0), fine = Number(input.fineCents || 0), discount = Number(input.discountCents || 0), installments = Math.max(1, Math.min(60, Number(input.installments || 1))), recurrenceCount = Math.max(1, Math.min(60, Number(input.recurrenceCount || 1))), count = Math.max(installments, recurrenceCount), key = String(input.idempotencyKey || ''); if (!['income', 'expense'].includes(kind) || !String(input.description || '').trim() || !Number.isSafeInteger(gross) || gross <= 0 || !key)
    throw new functions.https.HttpsError('invalid-argument', 'Lançamento inválido.'); const marker = admin.firestore().collection('idempotencyKeys').doc(`${membership.companyId}_cashFlow_${key}`), first = admin.firestore().collection('financialTransactions').doc(), group = count > 1 ? admin.firestore().collection('financialSeries').doc() : null; await admin.firestore().runTransaction(async (tx) => { if ((await tx.get(marker)).exists)
    return; const now = new Date().toISOString(); for (let i = 0; i < count; i++) {
    const ref = i === 0 ? first : admin.firestore().collection('financialTransactions').doc(), partGross = splitCents(gross, count, i), partInterest = splitCents(interest, count, i), partFine = splitCents(fine, count, i), partDiscount = splitCents(discount, count, i), net = partGross + partInterest + partFine - partDiscount, due = addPeriod(String(input.dueDate || now.slice(0, 10)), i, String(input.recurrence || 'monthly'));
    tx.set(ref, { ...input, installments: null, recurrenceCount: null, idempotencyKey: null, companyId: membership.companyId, grossAmountCents: partGross, interestCents: partInterest, fineCents: partFine, discountCents: partDiscount, netAmountCents: net, settledAmountCents: 0, balanceAmountCents: net, dueDate: due, status: ['paid', 'received'].includes(String(input.status)) ? 'pending' : String(input.status || 'pending'), recurrenceGroupId: recurrenceCount > 1 ? group?.id : null, installmentGroupId: installments > 1 ? group?.id : null, installmentNumber: count > 1 ? i + 1 : null, installmentCount: count > 1 ? count : null, createdAt: now, updatedAt: now, createdBy: context.auth.uid, updatedBy: context.auth.uid, version: 1 });
} if (group)
    tx.set(group, { companyId: membership.companyId, type: installments > 1 ? 'installment' : 'recurrence', count, createdAt: now, createdBy: context.auth.uid }); tx.set(marker, { companyId: membership.companyId, type: 'cashFlow', entityId: first.id, createdAt: now }); tx.set(admin.firestore().collection('financialAuditLogs').doc(), { companyId: membership.companyId, action: 'create', entityType: 'cashFlowTransaction', entityId: first.id, userId: context.auth.uid, createdAt: now, before: null, after: { kind, grossAmountCents: gross, count } }); }); return { id: first.id }; });
exports.settleCashFlowTransaction = functions.https.onCall(async (payload, context) => { if (!context.auth)
    throw new functions.https.HttpsError('unauthenticated', 'Faça login para continuar.'); const membership = await financialMembership(context.auth.uid), id = String(payload?.id || ''), amount = Number(payload?.amountCents), bankId = String(payload?.bankAccountId || ''), key = String(payload?.idempotencyKey || ''); if (!id || !bankId || !key || !Number.isSafeInteger(amount) || amount <= 0)
    throw new functions.https.HttpsError('invalid-argument', 'Baixa inválida.'); const ref = admin.firestore().collection('financialTransactions').doc(id), bank = admin.firestore().collection('bankAccounts').doc(bankId), marker = admin.firestore().collection('idempotencyKeys').doc(`${membership.companyId}_settlement_${key}`); await admin.firestore().runTransaction(async (tx) => { const [existing, snapshot, bankSnapshot] = await Promise.all([tx.get(marker), tx.get(ref), tx.get(bank)]); if (existing.exists)
    return; if (!snapshot.exists || snapshot.data()?.companyId !== membership.companyId || !bankSnapshot.exists || bankSnapshot.data()?.companyId !== membership.companyId)
    throw new functions.https.HttpsError('not-found', 'Lançamento ou conta não encontrado.'); const before = snapshot.data(), kind = String(before.kind || before.type), permission = kind === 'income' ? 'settleIncome' : 'settleExpense'; await requireFinancialPermission(membership, permission); if (['cancelled', 'renegotiated'].includes(before.status))
    throw new functions.https.HttpsError('failed-precondition', 'Este lançamento não pode receber baixa.'); const balance = Number(before.balanceAmountCents ?? before.netAmountCents ?? Math.round(Number(before.amount || 0) * 100)); if (amount > balance)
    throw new functions.https.HttpsError('failed-precondition', 'A baixa não pode superar o saldo.'); const settled = Number(before.settledAmountCents || 0) + amount, remaining = balance - amount, now = new Date().toISOString(), status = remaining === 0 ? (kind === 'income' ? 'received' : 'paid') : (kind === 'income' ? 'partiallyReceived' : 'partiallyPaid'), direction = kind === 'income' ? 1 : -1; tx.update(ref, { settledAmountCents: settled, balanceAmountCents: remaining, settlementDate: String(payload.date || now.slice(0, 10)), bankAccountId: bankId, bankAccountName: bankSnapshot.data().name, status, updatedAt: now, updatedBy: context.auth.uid, version: Number(before.version || 0) + 1 }); tx.update(bank, { currentBalanceCents: Number(bankSnapshot.data().currentBalanceCents || 0) + direction * amount, updatedAt: now, updatedBy: context.auth.uid, version: Number(bankSnapshot.data().version || 0) + 1 }); const settlement = admin.firestore().collection('financialSettlements').doc(); tx.set(settlement, { companyId: membership.companyId, transactionId: id, bankAccountId: bankId, amountCents: amount, date: String(payload.date || now.slice(0, 10)), type: kind === 'income' ? 'receipt' : 'payment', createdAt: now, createdBy: context.auth.uid }); tx.set(marker, { companyId: membership.companyId, type: 'settlement', entityId: settlement.id, createdAt: now }); tx.set(admin.firestore().collection('financialAuditLogs').doc(), { companyId: membership.companyId, action: 'settle', entityType: 'cashFlowTransaction', entityId: id, userId: context.auth.uid, createdAt: now, before: { settledAmountCents: before.settledAmountCents || 0, balanceAmountCents: balance }, after: { settledAmountCents: settled, balanceAmountCents: remaining, status } }); }); return { id }; });
exports.commandCashFlowTransaction = functions.https.onCall(async (payload, context) => { if (!context.auth)
    throw new functions.https.HttpsError('unauthenticated', 'Faça login para continuar.'); const membership = await financialMembership(context.auth.uid), id = String(payload?.id || ''), action = String(payload?.action || ''), reason = String(payload?.reason || '').trim(), key = String(payload?.idempotencyKey || ''); if (!id || !['cancel', 'reverse', 'renegotiate', 'duplicate'].includes(action) || !key)
    throw new functions.https.HttpsError('invalid-argument', 'Comando inválido.'); await requireFinancialPermission(membership, action === 'reverse' ? 'reverseTransaction' : action === 'renegotiate' ? 'renegotiateTransaction' : action === 'duplicate' ? 'createExpense' : 'reverseTransaction'); const ref = admin.firestore().collection('financialTransactions').doc(id), marker = admin.firestore().collection('idempotencyKeys').doc(`${membership.companyId}_cashCommand_${key}`); await admin.firestore().runTransaction(async (tx) => { const [done, snapshot] = await Promise.all([tx.get(marker), tx.get(ref)]); if (done.exists)
    return; if (!snapshot.exists || snapshot.data()?.companyId !== membership.companyId)
    throw new functions.https.HttpsError('not-found', 'Lançamento não encontrado.'); const before = snapshot.data(), settled = Number(before.settledAmountCents || 0), now = new Date().toISOString(); if (action === 'cancel' && settled > 0)
    throw new functions.https.HttpsError('failed-precondition', 'Lançamentos com baixa devem ser estornados.'); if (['cancel', 'reverse', 'renegotiate'].includes(action) && !reason)
    throw new functions.https.HttpsError('invalid-argument', 'Informe o motivo da operação.'); let createdId; if (action === 'cancel')
    tx.update(ref, { status: 'cancelled', cancellationReason: reason, updatedAt: now, updatedBy: context.auth.uid, version: Number(before.version || 0) + 1 });
else if (action === 'reverse') {
    if (settled <= 0 || !before.bankAccountId)
        throw new functions.https.HttpsError('failed-precondition', 'Não existe valor efetivado para estornar.');
    const bank = admin.firestore().collection('bankAccounts').doc(String(before.bankAccountId)), bankSnap = await tx.get(bank);
    if (!bankSnap.exists)
        throw new functions.https.HttpsError('not-found', 'Conta da baixa não encontrada.');
    const reversal = admin.firestore().collection('financialTransactions').doc();
    createdId = reversal.id;
    tx.set(reversal, { ...before, description: `Estorno: ${before.description}`, grossAmountCents: -settled, netAmountCents: -settled, settledAmountCents: -settled, balanceAmountCents: 0, status: before.kind === 'income' ? 'received' : 'paid', reversalOfId: id, notes: reason, createdAt: now, updatedAt: now, createdBy: context.auth.uid, updatedBy: context.auth.uid, version: 1 });
    tx.update(ref, { status: 'cancelled', reversedAt: now, reversalId: reversal.id, updatedAt: now, updatedBy: context.auth.uid, version: Number(before.version || 0) + 1 });
    const direction = before.kind === 'income' ? -1 : 1;
    tx.update(bank, { currentBalanceCents: Number(bankSnap.data().currentBalanceCents || 0) + direction * settled, updatedAt: now, updatedBy: context.auth.uid, version: Number(bankSnap.data().version || 0) + 1 });
}
else {
    const copy = admin.firestore().collection('financialTransactions').doc();
    createdId = copy.id;
    const due = new Date();
    due.setDate(due.getDate() + 30);
    tx.set(copy, { ...before, status: 'pending', settledAmountCents: 0, balanceAmountCents: Number(before.netAmountCents), settlementDate: null, dueDate: due.toISOString().slice(0, 10), renegotiatedFromId: action === 'renegotiate' ? id : null, description: action === 'duplicate' ? `${before.description} (cópia)` : before.description, notes: reason || before.notes, createdAt: now, updatedAt: now, createdBy: context.auth.uid, updatedBy: context.auth.uid, version: 1 });
    if (action === 'renegotiate')
        tx.update(ref, { status: 'renegotiated', renegotiatedToId: copy.id, updatedAt: now, updatedBy: context.auth.uid, version: Number(before.version || 0) + 1 });
} tx.set(marker, { companyId: membership.companyId, type: 'cashCommand', entityId: createdId || id, createdAt: now }); tx.set(admin.firestore().collection('financialAuditLogs').doc(), { companyId: membership.companyId, action, entityType: 'cashFlowTransaction', entityId: id, userId: context.auth.uid, createdAt: now, before, after: { createdId, reason } }); }); return { id }; });
exports.importCashFlowTransactions = functions.https.onCall(async (payload, context) => { if (!context.auth)
    throw new functions.https.HttpsError('unauthenticated', 'Faça login para continuar.'); const membership = await financialMembership(context.auth.uid); await requireFinancialPermission(membership, 'importTransactions'); const rows = Array.isArray(payload?.rows) ? payload.rows.slice(0, 100) : []; if (!rows.length)
    throw new functions.https.HttpsError('invalid-argument', 'Arquivo sem lançamentos.'); const batch = admin.firestore().batch(), now = new Date().toISOString(); let imported = 0; for (const raw of rows) {
    const input = cleanFinancialValue(raw), key = String(input.idempotencyKey || '');
    if (!key || !['income', 'expense'].includes(String(input.kind)) || !Number.isSafeInteger(Number(input.grossAmountCents)) || Number(input.grossAmountCents) <= 0)
        continue;
    const marker = admin.firestore().collection('idempotencyKeys').doc(`${membership.companyId}_cashImport_${key}`);
    if ((await marker.get()).exists)
        continue;
    const ref = admin.firestore().collection('financialTransactions').doc(), net = Number(input.grossAmountCents) + Number(input.interestCents || 0) + Number(input.fineCents || 0) - Number(input.discountCents || 0);
    batch.set(ref, { ...input, companyId: membership.companyId, netAmountCents: net, settledAmountCents: 0, balanceAmountCents: net, status: String(input.status || 'pending'), createdAt: now, updatedAt: now, createdBy: context.auth.uid, updatedBy: context.auth.uid, version: 1 });
    batch.set(marker, { companyId: membership.companyId, type: 'cashImport', entityId: ref.id, createdAt: now });
    imported++;
} batch.set(admin.firestore().collection('financialAuditLogs').doc(), { companyId: membership.companyId, action: 'import', entityType: 'cashFlowTransaction', entityId: 'batch', userId: context.auth.uid, createdAt: now, before: null, after: { imported } }); await batch.commit(); return { imported }; });
function cleanFinancialValue(value) {
    if (value === undefined)
        return null;
    if (value === null || typeof value === 'string' || typeof value === 'boolean')
        return value;
    if (typeof value === 'number') {
        if (!Number.isSafeInteger(value))
            throw new functions.https.HttpsError('invalid-argument', 'Valores numéricos devem ser inteiros seguros. Use centavos ou pontos-base.');
        return value;
    }
    if (Array.isArray(value))
        return value.slice(0, 100).map(cleanFinancialValue);
    if (typeof value === 'object')
        return Object.fromEntries(Object.entries(value).slice(0, 100).map(([key, item]) => [key, cleanFinancialValue(item)]));
    throw new functions.https.HttpsError('invalid-argument', 'Tipo de campo não suportado.');
}
exports.mutateFinancialConfiguration = functions.https.onCall(async (payload, context) => {
    if (!context.auth)
        throw new functions.https.HttpsError('unauthenticated', 'Faça login para continuar.');
    const action = String(payload?.action || '');
    const section = String(payload?.section || '');
    const id = payload?.id ? String(payload.id) : undefined;
    if (!configurationActions.includes(action) || !financialConfigurationCollections[section])
        throw new functions.https.HttpsError('invalid-argument', 'Comando de configuração inválido.');
    const membership = await financialMembership(context.auth.uid);
    const role = String(membership.role || '').toLocaleLowerCase('pt-BR');
    if (!financialAdministratorRoles.includes(role))
        throw new functions.https.HttpsError('permission-denied', 'Seu perfil não pode alterar configurações financeiras.');
    const input = cleanFinancialValue(payload?.value || {});
    const name = String(input.name || '').trim();
    if (!name || name.length > 160)
        throw new functions.https.HttpsError('invalid-argument', 'Informe um nome válido.');
    const collectionName = financialConfigurationCollections[section];
    const reference = id ? admin.firestore().collection(collectionName).doc(id) : admin.firestore().collection(collectionName).doc();
    await admin.firestore().runTransaction(async (transaction) => {
        const snapshot = await transaction.get(reference);
        const before = snapshot.exists ? snapshot.data() || null : null;
        if (action !== 'create' && !snapshot.exists)
            throw new functions.https.HttpsError('not-found', 'Configuração não encontrada.');
        if (snapshot.exists && before?.companyId !== membership.companyId)
            throw new functions.https.HttpsError('permission-denied', 'Configuração pertence a outra empresa.');
        if (action === 'inactivate' && section === 'categories') {
            const linked = await admin.firestore().collection('financialTransactions').where('companyId', '==', membership.companyId).where('categoryId', '==', reference.id).limit(1).get();
            if (!linked.empty && payload?.hardDelete)
                throw new functions.https.HttpsError('failed-precondition', 'Categorias utilizadas não podem ser excluídas.');
        }
        const timestamp = new Date().toISOString();
        const after = { ...input, section, status: action === 'inactivate' ? 'inactive' : String(input.status || 'active'), companyId: membership.companyId, updatedAt: timestamp, updatedBy: context.auth.uid, ...(!snapshot.exists ? { createdAt: timestamp, createdBy: context.auth.uid } : {}), version: Number(before?.version || 0) + 1 };
        transaction.set(reference, after, { merge: false });
        const audit = admin.firestore().collection('financialAuditLogs').doc();
        transaction.set(audit, { companyId: membership.companyId, action, entityType: section, entityId: reference.id, userId: context.auth.uid, createdAt: timestamp, before, after, source: 'mutateFinancialConfiguration' });
    });
    return { id: reference.id };
});
exports.mutateBillingProvider = functions.https.onCall(async (payload, context) => {
    if (!context.auth)
        throw new functions.https.HttpsError('unauthenticated', 'Faça login para continuar.');
    const email = String(context.auth.token.email || context.auth.token.firebase?.identities?.email?.[0] || '').toLowerCase();
    if (email !== 'admin@blutecnologias.com.br') {
        throw new functions.https.HttpsError('permission-denied', 'Apenas o administrador da Blu pode alterar o gateway.');
    }
    const action = String(payload?.action || 'get').toLowerCase();
    const providerId = String(payload?.providerId || payload?.id || 'pagarme').trim() || 'pagarme';
    const reference = admin.firestore().collection('billingProviders').doc(providerId);
    const firstString = (...values) => values.map((value) => String(value || '').trim()).find(Boolean) || '';
    if (action === 'get') {
        const snapshot = await reference.get();
        if (!snapshot.exists) {
            return {
                provider: {
                    id: providerId,
                    name: 'Pagar.me',
                    type: 'payment_gateway',
                    enabled: false,
                    environment: 'production',
                    handle: '',
                    publicKey: '',
                    capabilities: ['checkout_link', 'pix', 'credit_card', 'installments', 'webhook', 'payment_check'],
                },
            };
        }
        const raw = snapshot.data() || {};
        return {
            provider: {
                id: snapshot.id,
                ...raw,
                handle: firstString(raw.handle, raw.secretKey, raw.apiKey, raw.secret_key),
                publicKey: firstString(raw.publicKey, raw.publishableKey, raw.publicApiKey, raw.clientKey, raw.public_key),
            },
        };
    }
    if (action !== 'save') {
        throw new functions.https.HttpsError('invalid-argument', 'Ação inválida.');
    }
    const input = cleanFinancialValue(payload?.value || {});
    const rawHandle = firstString(input.handle, input.secretKey, input.apiKey, input.secret_key);
    const rawPublicKey = firstString(input.publicKey, input.publishableKey, input.publicApiKey, input.clientKey, input.public_key);
    const handle = rawHandle.startsWith('pk_') ? '' : rawHandle;
    const publicKey = rawPublicKey || (rawHandle.startsWith('pk_') ? rawHandle : '');
    if (!handle) {
        throw new functions.https.HttpsError('invalid-argument', 'Informe a chave secreta do gateway.');
    }
    const now = new Date().toISOString();
    const snapshot = await reference.get();
    const before = snapshot.exists ? snapshot.data() || null : null;
    const after = {
        id: providerId,
        name: String(input.name || 'Pagar.me').trim() || 'Pagar.me',
        type: String(input.type || 'payment_gateway').trim() || 'payment_gateway',
        enabled: input.enabled !== false,
        environment: String(input.environment || 'production').trim() || 'production',
        handle,
        accountId: String(input.accountId || '').trim(),
        publicKey,
        secretKey: handle,
        publishableKey: publicKey,
        capabilities: Array.isArray(input.capabilities) && input.capabilities.length
            ? input.capabilities.map((item) => String(item).trim()).filter(Boolean)
            : ['checkout_link', 'pix', 'credit_card', 'installments', 'webhook', 'payment_check'],
        updatedAt: now,
        createdAt: before?.createdAt || now,
        createdBy: before?.createdBy || context.auth.uid,
        updatedBy: context.auth.uid,
    };
    await reference.set(after, { merge: true });
    await admin.firestore().collection('financialAuditLogs').doc().set({
        companyId: 'blu-platform',
        action: 'saveGateway',
        entityType: 'billingProvider',
        entityId: providerId,
        userId: context.auth.uid,
        createdAt: now,
        before,
        after,
        source: 'mutateBillingProvider',
    });
    return { provider: after };
});
exports.deleteBluHqUser = functions.https.onCall(async (payload, context) => {
    if (!context.auth)
        throw new functions.https.HttpsError('unauthenticated', 'Faça login para continuar.');
    const email = String(context.auth.token.email || context.auth.token.firebase?.identities?.email?.[0] || '').toLowerCase();
    if (email !== 'admin@blutecnologias.com.br') {
        throw new functions.https.HttpsError('permission-denied', 'Apenas o administrador da Blu pode excluir usuários da plataforma.');
    }
    const userId = String(payload?.userId || '').trim();
    if (!userId)
        throw new functions.https.HttpsError('invalid-argument', 'Informe o usuário a ser excluído.');
    if (context.auth.uid === userId)
        throw new functions.https.HttpsError('failed-precondition', 'Não é possível excluir o usuário autenticado no momento.');
    const now = new Date().toISOString();
    const db = admin.firestore();
    const relatedCollections = ['companyUsers', 'platformCustomers', 'bluTeamMembers', 'partnerUsers'];
    const snapshots = await Promise.all(relatedCollections.map((name) => db.collection(name).where('userId', '==', userId).get()));
    const docsToDelete = snapshots.flatMap((snapshot) => snapshot.docs);
    const firstMatch = docsToDelete[0]?.data() || null;
    const companyId = String(firstMatch?.companyId || firstMatch?.partnerId || 'blu-platform');
    await db.runTransaction(async (transaction) => {
        for (const snapshot of snapshots) {
            snapshot.docs.forEach((item) => transaction.delete(item.ref));
        }
        transaction.set(db.collection('financialAuditLogs').doc(), {
            companyId,
            action: 'deleteBluHqUser',
            entityType: 'platformUser',
            entityId: userId,
            userId: context.auth.uid,
            createdAt: now,
            before: {
                userId,
                email: firstMatch?.email || '',
                name: firstMatch?.name || '',
                companyId,
                deletedCollections: relatedCollections.filter((name, index) => snapshots[index].docs.length > 0),
            },
            after: null,
            source: 'deleteBluHqUser',
        });
    });
    try {
        await admin.auth().deleteUser(userId);
    }
    catch (error) {
        console.error('deleteBluHqUser: auth deletion failed', error?.message || error);
        throw new functions.https.HttpsError('internal', 'Os registros foram removidos do Firestore, mas não foi possível excluir o usuário no Auth. Verifique as permissões do Admin SDK.');
    }
    return {
        userId,
        deletedCollections: relatedCollections.filter((name, index) => snapshots[index].docs.length > 0),
    };
});
// Inicializa o admin apenas uma vez. Em alguns ambientes a Database URL
// não é detectada automaticamente, então tentamos montar a databaseURL a
// partir de variáveis de ambiente conhecidas (FIREBASE_DATABASE_URL ou
// GCLOUD_PROJECT/GCP_PROJECT). Isso evita o erro "Can't determine Firebase Database URL.".
try {
    if (!admin.apps.length) {
        const envDb = process.env.FIREBASE_DATABASE_URL || process.env.FIREBASE_DATABASEURL || process.env.FIREBASE_DATABASE;
        const projectId = process.env.GCLOUD_PROJECT || process.env.GCP_PROJECT || process.env.GOOGLE_CLOUD_PROJECT || process.env.GAE_APPLICATION || undefined;
        // Prefer explicit env var. If missing, try common Realtime DB host patterns.
        let databaseURL = envDb;
        if (!databaseURL && projectId) {
            // Newer projects often use <project>-default-rtdb.firebaseio.com
            const candidate1 = `https://${projectId}-default-rtdb.firebaseio.com`;
            const candidate2 = `https://${projectId}.firebaseio.com`;
            // Prefer candidate1 then candidate2
            databaseURL = candidate1 || candidate2;
            console.log('admin: inferred database candidates=', [candidate1, candidate2]);
        }
        if (databaseURL) {
            admin.initializeApp({ databaseURL });
            console.log('admin initialized with databaseURL=', databaseURL);
        }
        else {
            admin.initializeApp();
            console.log('admin initialized without explicit databaseURL');
        }
    }
}
catch (e) {
    // já inicializado no ambiente do emulador ou em deploy
    console.log('admin.initializeApp skipped or failed (already initialized?):', String(e));
}
// Função HTTP de teste para verificar deploy/visibilidade
exports.helloWorld = functions.https.onRequest((req, res) => {
    res.send('Hello from BluTecnologias functions!');
});
// Proxy público e estritamente limitado às consultas oficiais usadas pela Blu.
// Não aceita credenciais, headers de autenticação, métodos de escrita ou URLs arbitrárias.
exports.pncpProxy = functions.https.onRequest((req, res) => {
    cors({ origin: true, methods: ['GET'] })(req, res, () => {
        if (req.method !== 'GET') {
            res.status(405).json({ message: 'Método não permitido.' });
            return;
        }
        const incomingPath = req.path.replace(/^\/api\/pncp/, '');
        const pathMap = {
            '/domain/v1/modalidades': '/api/pncp/v1/modalidades',
            '/consulta/v1/contratacoes/publicacao': '/api/consulta/v1/contratacoes/publicacao',
        };
        const detailPattern = /^\/consulta\/v1\/orgaos\/\d{14}\/compras\/\d{4}\/\d+$/;
        const domainPattern = /^\/domain\/v1\/orgaos\/\d{14}\/(compras\/\d{4}\/\d+\/(itens(\/\d+\/resultados)?|arquivos|historico)|contratos\/contratacao\/\d{4}\/\d+)$/;
        const filePattern = /^\/file\/v1\/orgaos\/\d{14}\/compras\/\d{4}\/\d+\/arquivos\/\d+$/;
        const upstreamPath = pathMap[incomingPath]
            || (detailPattern.test(incomingPath) ? incomingPath.replace(/^\/consulta\/v1/, '/api/consulta/v1') : undefined)
            || (domainPattern.test(incomingPath) ? incomingPath.replace(/^\/domain\/v1/, '/api/pncp/v1') : undefined)
            || (filePattern.test(incomingPath) ? incomingPath.replace(/^\/file\/v1/, '/pncp-api/v1') : undefined);
        if (!upstreamPath) {
            res.status(404).json({ message: 'Consulta não suportada.' });
            return;
        }
        const allowedParameters = incomingPath.includes('modalidades')
            ? ['statusAtivo']
            : ['dataInicial', 'dataFinal', 'codigoModalidadeContratacao', 'uf', 'pagina'];
        const query = new URLSearchParams();
        allowedParameters.forEach((name) => {
            const value = req.query[name];
            if (typeof value === 'string' && value.length <= 32)
                query.set(name, value);
        });
        const upstreamUrl = `https://pncp.gov.br${upstreamPath}?${query.toString()}`;
        const upstreamRequest = https.get(upstreamUrl, { headers: { Accept: 'application/json', 'User-Agent': 'Blu-PNCP-Connector/1.0' } }, (upstream) => {
            const chunks = [];
            upstream.on('data', (chunk) => chunks.push(Buffer.from(chunk)));
            upstream.on('end', () => {
                const status = upstream.statusCode || 502;
                res.status(status);
                const disposition = String(upstream.headers['content-disposition'] || '');
                const filename = /filename="?([^";]+)"?/i.exec(disposition)?.[1] || 'arquivo';
                const extension = filename.split('.').pop()?.toLowerCase();
                const previewTypes = { pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', txt: 'text/plain' };
                res.set('Content-Type', filePattern.test(incomingPath) ? (previewTypes[extension || ''] || upstream.headers['content-type'] || 'application/octet-stream') : (upstream.headers['content-type'] || 'application/json'));
                if (filePattern.test(incomingPath))
                    res.set('Content-Disposition', `inline; filename="${filename.replace(/["\r\n]/g, '')}"`);
                res.set('Cache-Control', incomingPath.includes('modalidades') ? 'public, max-age=3600' : 'public, max-age=60');
                res.send(Buffer.concat(chunks));
            });
        });
        upstreamRequest.setTimeout(15000, () => {
            upstreamRequest.destroy(new Error('PNCP upstream timeout'));
        });
        upstreamRequest.on('error', (error) => {
            console.error('pncpProxy:', error.message);
            if (!res.headersSent)
                res.status(504).json({ message: 'O PNCP está temporariamente indisponível.' });
        });
    });
});
// Proxy restrito à consulta pública de contratações do Compras.gov.br.
exports.comprasGovProxy = functions.https.onRequest((req, res) => {
    cors({ origin: true, methods: ['GET'] })(req, res, () => {
        if (req.method !== 'GET') {
            res.status(405).json({ message: 'Método não permitido.' });
            return;
        }
        const incomingPath = req.path.replace(/^\/api\/compras-gov/, '');
        if (incomingPath !== '/modulo-contratacoes/1_consultarContratacoes_PNCP_14133') {
            res.status(404).json({ message: 'Consulta não suportada.' });
            return;
        }
        const allowed = ['pagina', 'tamanhoPagina', 'dataPublicacaoPncpInicial', 'dataPublicacaoPncpFinal', 'codigoModalidade', 'unidadeOrgaoUfSigla'];
        const query = new URLSearchParams();
        allowed.forEach((name) => { const value = req.query[name]; if (typeof value === 'string' && value.length <= 32)
            query.set(name, value); });
        const upstreamUrl = `https://dadosabertos.compras.gov.br${incomingPath}?${query}`;
        https.get(upstreamUrl, { headers: { Accept: 'application/json', 'User-Agent': 'Blu-ComprasGov-Connector/1.0' } }, (upstream) => {
            const chunks = [];
            upstream.on('data', (chunk) => chunks.push(Buffer.from(chunk)));
            upstream.on('end', () => { res.status(upstream.statusCode || 502); res.set('Content-Type', upstream.headers['content-type'] || 'application/json'); res.set('Cache-Control', 'public, max-age=60'); res.send(Buffer.concat(chunks)); });
        }).on('error', (error) => { console.error('comprasGovProxy:', error.message); res.status(502).json({ message: 'O Compras.gov.br está temporariamente indisponível.' }); });
    });
});
exports.tceCeProxy = functions.https.onRequest((req, res) => { cors({ origin: true, methods: ['GET'] })(req, res, () => { if (req.method !== 'GET') {
    res.status(405).json({ message: 'Método não permitido.' });
    return;
} const path = req.path.replace(/^\/api\/tce-ce/, ''); const allowedPaths = ['/municipios', '/processos_administrativos_contratacoes']; if (!allowedPaths.includes(path)) {
    res.status(404).json({ message: 'Consulta não suportada.' });
    return;
} const allowed = ['codigo_municipio', 'data_inicio', 'data_fim', '$format', '$count', '$start_index']; const query = new URLSearchParams(); allowed.forEach((name) => { const value = req.query[name]; if (typeof value === 'string' && value.length <= 32)
    query.set(name, value); }); https.get(`https://api-dados-abertos.tce.ce.gov.br/sim${path}?${query}`, { headers: { Accept: 'application/json', 'User-Agent': 'Blu-TCECE-Connector/1.0' } }, (upstream) => { const chunks = []; upstream.on('data', (chunk) => chunks.push(Buffer.from(chunk))); upstream.on('end', () => { res.status(upstream.statusCode || 502); res.set('Content-Type', upstream.headers['content-type'] || 'application/json'); res.set('Cache-Control', path === '/municipios' ? 'public, max-age=86400' : 'public, max-age=300'); res.send(Buffer.concat(chunks)); }); }).on('error', () => res.status(502).json({ message: 'TCE-CE temporariamente indisponível.' })); }); });
const validGtin = (barcode) => {
    if (![8, 12, 13, 14].includes(barcode.length) || !/^\d+$/.test(barcode))
        return false;
    const digits = barcode.split('').map(Number);
    const checkDigit = digits.pop();
    const sum = digits.reverse().reduce((total, digit, index) => total + digit * (index % 2 === 0 ? 3 : 1), 0);
    return (10 - (sum % 10)) % 10 === checkDigit;
};
const getPublicProductJson = (url, redirects = 0) => new Promise((resolve, reject) => {
    if (redirects > 3) {
        reject(new Error('Muitos redirecionamentos na consulta do produto.'));
        return;
    }
    const request = https.get(url, { headers: { Accept: 'application/json', 'User-Agent': 'Blu-ProductCatalog/1.0 (contato@blutecnologias.com.br)' } }, (response) => {
        if (response.statusCode && response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
            response.resume();
            getPublicProductJson(new URL(response.headers.location, url).toString(), redirects + 1).then(resolve, reject);
            return;
        }
        const chunks = [];
        response.on('data', (chunk) => chunks.push(Buffer.from(chunk)));
        response.on('end', () => {
            if (response.statusCode !== 200) {
                reject(new Error(`Base de produtos retornou HTTP ${response.statusCode || 502}.`));
                return;
            }
            try {
                resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
            }
            catch {
                reject(new Error('A base de produtos retornou uma resposta inválida.'));
            }
        });
    });
    request.on('error', reject);
    request.setTimeout(10000, () => request.destroy(new Error('A consulta do produto excedeu o tempo limite.')));
});
exports.lookupProductBarcode = functions.https.onCall(async (payload, context) => {
    if (!context.auth)
        throw new functions.https.HttpsError('unauthenticated', 'Faça login para consultar produtos.');
    const barcode = String(payload?.barcode || '').replace(/\D/g, '');
    if (!validGtin(barcode))
        throw new functions.https.HttpsError('invalid-argument', 'Informe um código GTIN/EAN válido.');
    try {
        const fields = 'code,product_name,product_name_pt,generic_name,generic_name_pt,brands,categories,categories_tags,quantity,image_front_url';
        let data;
        let source = 'Open Food Facts';
        let lastError;
        const sources = [
            `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(barcode)}.json?fields=${fields}`,
            `https://br.openfoodfacts.org/api/v2/product/${encodeURIComponent(barcode)}.json?fields=${fields}`,
        ];
        for (const url of sources) {
            try {
                data = await getPublicProductJson(url);
                break;
            }
            catch (error) {
                lastError = error;
            }
        }
        if (!data) {
            try {
                data = await getPublicProductJson(`https://api.upcitemdb.com/prod/trial/lookup?upc=${encodeURIComponent(barcode)}`);
                source = 'UPCitemdb';
            }
            catch (error) {
                lastError = error;
            }
        }
        if (!data) {
            if (String(lastError?.message || '').includes('HTTP 404')) {
                return { found: false, barcode, source: 'catálogos públicos' };
            }
            throw lastError || new Error('Nenhuma base de produtos respondeu.');
        }
        const product = (data.product || (Array.isArray(data.items) ? data.items[0] : undefined));
        if (!product)
            return { found: false, barcode, source };
        const first = (...values) => values.map((value) => String(value || '').trim()).find(Boolean) || '';
        const rawCategory = first(product.categories, Array.isArray(product.categories_tags) ? product.categories_tags[0] : '');
        return {
            found: true,
            barcode,
            source,
            product: {
                name: first(product.product_name_pt, product.product_name, product.generic_name_pt, product.generic_name, product.title),
                brand: first(product.brands, product.brand),
                category: first(rawCategory, product.category).replace(/^[a-z]{2}:/i, '').replace(/-/g, ' '),
                quantity: first(product.quantity, product.size, product.weight),
                imageUrl: first(product.image_front_url, Array.isArray(product.images) ? product.images[0] : ''),
            },
        };
    }
    catch (error) {
        console.error('lookupProductBarcode:', error);
        throw new functions.https.HttpsError('unavailable', 'A consulta por código de barras está temporariamente indisponível.');
    }
});
exports.portalComprasPublicasProxy = functions.https.onRequest((req, res) => {
    cors({ origin: true, methods: ['GET'] })(req, res, () => {
        if (req.method !== 'GET') {
            res.status(405).json({ message: 'Método não permitido.' });
            return;
        }
        const path = req.path.replace(/^\/api\/portal-compras-publicas/, '');
        const allowedPaths = ['/publico/listarProcessos', '/publico/listarProcessos/'];
        if (!allowedPaths.includes(path)) {
            res.status(404).json({ message: 'Consulta não suportada.' });
            return;
        }
        const query = new URLSearchParams();
        const allowedParameters = {
            publicKey: 160,
            cdSituacao: 4,
            dataInicio: 10,
            dataFim: 10,
            pagina: 8,
        };
        Object.entries(allowedParameters).forEach(([name, maxLength]) => {
            const value = req.query[name];
            if (typeof value === 'string' && value.length <= maxLength)
                query.set(name, value);
        });
        if (!query.get('publicKey')) {
            res.status(400).json({ message: 'PublicKey não informada.' });
            return;
        }
        const upstreamUrl = `https://apipcp.portaldecompraspublicas.com.br${path}?${query.toString()}`;
        https
            .get(upstreamUrl, { headers: { Accept: 'application/json', 'User-Agent': 'Blu-PortalComprasPublicas-Connector/1.0' } }, (upstream) => {
            const chunks = [];
            upstream.on('data', (chunk) => chunks.push(Buffer.from(chunk)));
            upstream.on('end', () => {
                res.status(upstream.statusCode || 502);
                res.set('Content-Type', upstream.headers['content-type'] || 'application/json');
                res.set('Cache-Control', 'public, max-age=60');
                res.send(Buffer.concat(chunks));
            });
        })
            .on('error', (error) => {
            console.error('portalComprasPublicasProxy:', error.message);
            res.status(502).json({ message: 'O Portal de Compras Públicas está temporariamente indisponível.' });
        });
    });
});
// Helper to parse data URLs (data:<mime>;base64,<data>)
function parseDataUrl(dataUrl) {
    const match = /^data:([^;]+);base64,([\s\S]*)$/.exec(dataUrl);
    if (!match)
        return null;
    return { mime: match[1], base64: match[2].replace(/\s/g, '') };
}
function appendExtraEmailAttachments(extraAttachments, attachments) {
    if (!Array.isArray(extraAttachments))
        return [];
    if (extraAttachments.length > 10)
        throw new Error('Anexe no máximo 10 arquivos extras por cobrança.');
    const names = [];
    let totalBytes = 0;
    for (const file of extraAttachments) {
        if (!file || typeof file.dataUrl !== 'string')
            continue;
        const parsed = parseDataUrl(file.dataUrl);
        if (!parsed)
            continue;
        const content = Buffer.from(parsed.base64, 'base64');
        totalBytes += content.length;
        if (content.length > 8 * 1024 * 1024 || totalBytes > 18 * 1024 * 1024) {
            throw new Error('Os anexos extras ultrapassam o limite de tamanho do e-mail.');
        }
        const filename = String(file.name || 'anexo').replace(/[\\/\r\n\0]/g, '_').slice(0, 140) || 'anexo';
        attachments.push({ filename, content, contentType: parsed.mime });
        names.push(filename);
    }
    return names;
}
function escapeEmailHtml(value) {
    return String(value || '').replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
}
// Normalize config values (strip surrounding quotes and trim)
function normalizeCfgValue(v) {
    if (typeof v !== 'string')
        return v;
    let s = v.trim();
    if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
        s = s.slice(1, -1);
    }
    return s;
}
// Module-scoped transporter memoization mirroring oassessor logic
let cachedTransporter = null;
let cachedFrom = undefined;
function getTransporter() {
    if (cachedTransporter)
        return { transporter: cachedTransporter, from: cachedFrom };
    // Prefer process.env, then functions.config().smtp
    const cfg = functions.config && functions.config().smtp ? functions.config().smtp : undefined;
    const host = normalizeCfgValue(process.env.SMTP_HOST) || normalizeCfgValue(cfg?.host) || undefined;
    const portRaw = normalizeCfgValue(process.env.SMTP_PORT) || normalizeCfgValue(cfg?.port) || undefined;
    const port = portRaw ? Number(portRaw) : undefined;
    const user = normalizeCfgValue(process.env.SMTP_USER) || normalizeCfgValue(cfg?.user) || undefined;
    const pass = normalizeCfgValue(process.env.SMTP_PASS) || normalizeCfgValue(cfg?.pass) || undefined;
    const fromEmail = normalizeCfgValue(process.env.FROM_EMAIL) || normalizeCfgValue(cfg?.from) || user;
    const fromName = normalizeCfgValue(process.env.FROM_NAME) || 'BluTecnologias';
    if (!user || !pass) {
        // can't build transporter without auth
        return { transporter: null, from: fromEmail };
    }
    // If host indicates Gmail or explicit SERVICE env var, prefer using 'service: "gmail"' which simplifies config
    const useGmailService = (String(host || '').toLowerCase().includes('gmail')) || (process.env.SMTP_SERVICE === 'gmail');
    const transportOpts = useGmailService ? { service: 'gmail', auth: { user, pass } } : { host, port, auth: { user, pass }, secure: port === 465 };
    try {
        cachedTransporter = nodemailer.createTransport(transportOpts);
        cachedFrom = `${fromName} <${fromEmail}>`;
        console.log('getTransporter: created transporter, gmail=', useGmailService, 'host=', host ? 'present' : 'none');
        return { transporter: cachedTransporter, from: cachedFrom };
    }
    catch (e) {
        console.error('getTransporter: error creating transporter', String(e));
        return { transporter: null, from: fromEmail };
    }
}
async function uploadBase64ToStorage(dataUrl, path) {
    try {
        const parsed = parseDataUrl(dataUrl);
        if (!parsed)
            return null;
        const bucket = admin.storage().bucket();
        const file = bucket.file(path);
        const buffer = Buffer.from(parsed.base64, 'base64');
        await file.save(buffer, {
            metadata: { contentType: parsed.mime },
        });
        // Torna o arquivo público para gerar uma URL de acesso direto
        await file.makePublic();
        return `https://storage.googleapis.com/${bucket.name}/${path}`;
    }
    catch (error) {
        console.error('Error uploading to storage:', error);
        return null;
    }
}
async function saveReportToStorageAndDb(clientId, reportFile, title, userId) {
    try {
        if (!reportFile || !reportFile.startsWith('data:'))
            return;
        const path = `reports/${clientId}/${Date.now()}_report.pdf`;
        const fileUrl = await uploadBase64ToStorage(reportFile, path) || reportFile;
        const report = {
            id: `report-${Date.now()}`,
            title: title || 'Relatório',
            month: new Date().toISOString().slice(0, 7),
            fileUrl: fileUrl,
            date: new Date().toISOString(),
            userId: userId || null
        };
        await admin.firestore().doc(`clients/${clientId}`).update({ reports: admin.firestore.FieldValue.arrayUnion(report) });
        console.log('Report saved successfully to Firestore:', report.id);
    }
    catch (e) {
        console.error('Error saving report:', e);
    }
}
async function saveInvoiceToStorageAndDb(clientId, invoiceFile, value, userId) {
    try {
        if (!invoiceFile || !invoiceFile.startsWith('data:'))
            return;
        const path = `invoices/${clientId}/${Date.now()}_invoice.pdf`;
        const fileUrl = await uploadBase64ToStorage(invoiceFile, path) || invoiceFile;
        const invoice = {
            id: `invoice-${Date.now()}`,
            month: new Date().toISOString().slice(0, 7),
            amount: Number(value || 0),
            status: 'sent',
            fileUrl: fileUrl,
            date: new Date().toISOString(),
            userId: userId || null
        };
        await admin.firestore().doc(`clients/${clientId}`).update({ invoices: admin.firestore.FieldValue.arrayUnion(invoice) });
        console.log('Invoice saved successfully to Firestore:', invoice.id);
    }
    catch (e) {
        console.error('Error saving invoice:', e);
    }
}
function fetchUrlToBuffer(url) {
    return new Promise((resolve, reject) => {
        https.get(url, (res) => {
            if (res.statusCode !== 200) {
                res.resume();
                return reject(new Error(`Request Failed. Status Code: ${res.statusCode}`));
            }
            const data = [];
            res.on('data', (chunk) => data.push(chunk));
            res.on('end', () => resolve(Buffer.concat(data)));
        }).on('error', reject);
    });
}
/**
 * Callable function to send billing emails.
 * Expects data: { clientId, title, value, bankAccount, invoiceFile?, reportFile?, emailText? }
 */
exports.sendBillingEmail = functions.https.onCall(async (data, context) => {
    try {
        const { clientId, title, value, bankAccount, pixKey, invoiceFile, reportFile, emailText, certificateFiles, selectedCertificates, extraAttachments, solutionSelect, userId, senderCompany } = data || {};
        console.log('sendBillingEmail called with:', {
            clientId,
            hasInvoice: !!invoiceFile,
            hasReport: !!reportFile,
            certFilesCount: certificateFiles?.length,
            selectedCertsCount: selectedCertificates?.length
        });
        if (!clientId)
            throw new functions.https.HttpsError('invalid-argument', 'clientId is required');
        const snap = await admin.firestore().doc(`clients/${clientId}`).get();
        if (!snap.exists)
            throw new functions.https.HttpsError('not-found', 'Client not found');
        const client = snap.data() || {};
        const to = client.email || client.financialContact || null;
        if (!to)
            throw new functions.https.HttpsError('failed-precondition', 'Client has no email to send to');
        // Build or get cached transporter
        const { transporter, from: computedFrom } = getTransporter();
        if (!transporter) {
            console.error('sendBillingEmail: transporter not available; host/user/pass missing at runtime');
            throw new functions.https.HttpsError('failed-precondition', 'SMTP configuration is missing or invalid.');
        }
        const effectiveFrom = computedFrom;
        // Debug info (avoid logging secrets)
        console.log('sendBillingEmail: sending via transporter, from=', effectiveFrom);
        const attachments = [];
        if (invoiceFile && typeof invoiceFile === 'string' && invoiceFile.length > 0) {
            if (invoiceFile.startsWith('data:')) {
                const parsed = parseDataUrl(invoiceFile);
                if (parsed)
                    attachments.push({ filename: 'Nota_Fiscal.pdf', content: Buffer.from(parsed.base64, 'base64'), contentType: parsed.mime });
            }
            else if (invoiceFile.startsWith('http')) {
                try {
                    const buffer = await fetchUrlToBuffer(invoiceFile);
                    attachments.push({ filename: 'Nota_Fiscal.pdf', content: buffer });
                }
                catch (err) {
                    console.error('Error attaching invoice from URL:', err);
                }
            }
        }
        if (reportFile && typeof reportFile === 'string' && reportFile.length > 0) {
            if (reportFile.startsWith('data:')) {
                const parsed = parseDataUrl(reportFile);
                if (parsed)
                    attachments.push({ filename: 'Relatorio.pdf', content: Buffer.from(parsed.base64, 'base64'), contentType: parsed.mime });
            }
            else if (reportFile.startsWith('http')) {
                try {
                    const buffer = await fetchUrlToBuffer(reportFile);
                    attachments.push({ filename: 'Relatorio.pdf', content: buffer });
                }
                catch (err) {
                    console.error('Error attaching report from URL:', err);
                }
            }
        }
        // certificateFiles: optional array of { filename, dataUrl } OR selectedCertificates { name, fileUrl }
        const certs = certificateFiles || selectedCertificates;
        if (Array.isArray(certs)) {
            for (const cf of certs) {
                if (cf) {
                    const fname = cf.filename || (cf.name ? `${cf.name}.pdf` : 'documento.pdf');
                    // Check for dataUrl or fileUrl being a data URI
                    const rawDataUrl = cf.dataUrl || (typeof cf.fileUrl === 'string' && cf.fileUrl.startsWith('data:') ? cf.fileUrl : null);
                    const remoteUrl = cf.fileUrl || (typeof cf.path === 'string' && cf.path.startsWith('http') ? cf.path : null);
                    if (typeof rawDataUrl === 'string') {
                        const parsed = parseDataUrl(rawDataUrl);
                        if (parsed) {
                            attachments.push({ filename: fname, content: Buffer.from(parsed.base64, 'base64'), contentType: parsed.mime });
                            console.log(`Attached certificate (Base64): ${fname}`);
                        }
                        else {
                            console.warn(`Failed to parse Data URI for certificate: ${fname}`);
                        }
                    }
                    else if (typeof remoteUrl === 'string' && remoteUrl.startsWith('http')) {
                        try {
                            const buffer = await fetchUrlToBuffer(remoteUrl);
                            attachments.push({ filename: fname, content: buffer });
                            console.log(`Attached certificate (URL): ${fname}`);
                        }
                        catch (fetchErr) {
                            console.error(`Failed to fetch certificate ${fname}:`, fetchErr);
                        }
                    }
                    else if (typeof cf.fileUrl === 'string' && cf.fileUrl.length > 50) {
                        // Fallback: trata como base64 sem prefixo se for uma string longa
                        attachments.push({ filename: fname, content: Buffer.from(cf.fileUrl, 'base64'), contentType: 'application/pdf' });
                        console.log(`Attached certificate (Raw Base64): ${fname}`);
                    }
                }
            }
        }
        appendExtraEmailAttachments(extraAttachments, attachments);
        const attachmentList = attachments.map((item) => String(item.filename || 'Anexo'));
        const html = `
      <p>Olá, Prezados</p>
      <p>À ${escapeEmailHtml(client.razaoSocial)}</p>
      <p>Espero que este email os encontre bem. <br/>
      Estamos entrando em contato para enviar os arquivos em relação à fatura referente à ${escapeEmailHtml(solutionSelect || client.solutionSelect || 'serviços contratados')} </p>
      <ul>
        <li><strong>Título:</strong> ${escapeEmailHtml(title || '-')} </li>
        <li><strong>Valor:</strong> R$ ${Number(value || 0).toFixed(2)}</li>
        <li><strong>Conta para pagamento:</strong> ${escapeEmailHtml(bankAccount || 'Não informada')}</li>
        ${pixKey ? `<li><strong>Chave PIX:</strong> ${escapeEmailHtml(pixKey)}</li>` : ''}
      </ul>
      <p>${escapeEmailHtml(emailText).replace(/\r?\n/g, '<br />')}</p>
      ${attachmentList.length ? `<p><strong>Arquivos anexados:</strong></p><ul>${attachmentList.map((name) => `<li>${escapeEmailHtml(name)}</li>`).join('')}</ul>` : ''}
      <p>Atenciosamente, ${escapeEmailHtml(senderCompany || 'Blu Tecnologias')}. <br/>
      
      <br/>
      <strong>Enviado utilizando o sistema Blu</strong></p>
      <p> Para dúvidas ou suporte, entre em contato conosco através dos nossos canais oficiais. </p>
      <p> Este é um email automático, por favor, não responda. </p>
    `;
        const mailOptions = {
            from: effectiveFrom,
            to,
            subject: `Cobrança: ${title || 'Nova cobrança'}`,
            html,
            attachments
        };
        await transporter.sendMail(mailOptions);
        if (reportFile && typeof reportFile === 'string') {
            await saveReportToStorageAndDb(clientId, reportFile, `Relatório - ${title || 'Cobrança'}`, userId || context.auth?.uid);
        }
        if (invoiceFile && typeof invoiceFile === 'string') {
            await saveInvoiceToStorageAndDb(clientId, invoiceFile, value, userId || context.auth?.uid);
        }
        return { success: true };
    }
    catch (err) {
        console.error('sendBillingEmail error:', err);
        if (err instanceof functions.https.HttpsError)
            throw err;
        throw new functions.https.HttpsError('internal', err.message || 'Unknown error');
    }
});
// CORS middleware instance (allow all origins; the function will be protected by auth if needed)
const corsHandler = cors({ origin: true });
// HTTP endpoint that accepts POST from the frontend (handles CORS preflight)
exports.sendBillingEmailHttp = functions.https.onRequest((req, res) => {
    return corsHandler(req, res, async () => {
        // Diagnostic: log top-level functions.config keys and presence of env vars (avoid logging secrets)
        try {
            const topKeys = Object.keys(functions.config ? functions.config() : {});
            console.log('sendBillingEmailHttp: functions.config() top-level keys=', topKeys);
            const cfgKeys = Object.keys((functions.config().smtp) || {});
            console.log('sendBillingEmailHttp: functions.config().smtp keys=', cfgKeys);
        }
        catch (e) {
            console.log('sendBillingEmailHttp: functions.config() not available or error reading it', String(e));
        }
        // Also log whether env vars exist (do not print passwords)
        console.log('sendBillingEmailHttp: process.env has SMTP_HOST=', !!process.env.SMTP_HOST, 'SMTP_PORT=', !!process.env.SMTP_PORT, 'SMTP_USER=', !!process.env.SMTP_USER, 'SMTP_PASS=', !!process.env.SMTP_PASS);
        if (req.method !== 'POST') {
            return res.status(405).send('Method Not Allowed');
        }
        try {
            const data = req.body || {};
            const { clientId, to: directTo, title, value, bankAccount, pixKey, invoiceFile, reportFile, emailText, certificateFiles, selectedCertificates, extraAttachments, solutionSelect, userId, senderCompany } = data;
            // Allow testing by passing `to` directly in the POST body. If `to` is
            // provided we skip the Firestore lookup. Otherwise `clientId` is required.
            if (!directTo && !clientId)
                return res.status(400).json({ success: false, message: 'clientId or to is required' });
            let to = null;
            let client = null;
            if (directTo) {
                to = String(directTo);
            }
            else {
                try {
                    const snap = await admin.firestore().doc(`clients/${clientId}`).get();
                    if (!snap.exists)
                        return res.status(404).json({ success: false, message: 'Client not found' });
                    client = snap.data();
                    to = client.email || client.financialContact || null;
                }
                catch (dbErr) {
                    console.error('sendBillingEmailHttp error: ', dbErr && (dbErr.stack || dbErr));
                    return res.status(500).json({ success: false, message: `Database error: ${dbErr?.message || String(dbErr)}` });
                }
            }
            if (!to)
                return res.status(412).json({ success: false, message: 'Client has no email to send to' });
            // Prefer module transporter (reads env or functions.config). If missing, return error.
            const { transporter, from: computedFrom } = getTransporter();
            if (!transporter) {
                console.error('sendBillingEmailHttp: transporter not available; host/user/pass missing at runtime');
                return res.status(500).json({ success: false, message: 'SMTP configuration is missing.' });
            }
            const effectiveFrom = computedFrom;
            const attachments = [];
            if (invoiceFile && typeof invoiceFile === 'string' && invoiceFile.length > 0) {
                if (invoiceFile.startsWith('data:')) {
                    const parsed = parseDataUrl(invoiceFile);
                    if (parsed)
                        attachments.push({ filename: 'Nota_Fiscal.pdf', content: Buffer.from(parsed.base64, 'base64'), contentType: parsed.mime });
                }
                else if (invoiceFile.startsWith('http')) {
                    try {
                        const buffer = await fetchUrlToBuffer(invoiceFile);
                        attachments.push({ filename: 'Nota_Fiscal.pdf', content: buffer });
                    }
                    catch (err) {
                        console.error('Error attaching invoice from URL:', err);
                    }
                }
            }
            if (reportFile && typeof reportFile === 'string' && reportFile.length > 0) {
                if (reportFile.startsWith('data:')) {
                    const parsed = parseDataUrl(reportFile);
                    if (parsed)
                        attachments.push({ filename: 'Relatorio.pdf', content: Buffer.from(parsed.base64, 'base64'), contentType: parsed.mime });
                }
                else if (reportFile.startsWith('http')) {
                    try {
                        const buffer = await fetchUrlToBuffer(reportFile);
                        attachments.push({ filename: 'Relatorio.pdf', content: buffer });
                    }
                    catch (err) {
                        console.error('Error attaching report from URL:', err);
                    }
                }
            }
            // certificateFiles: optional array of { filename, dataUrl } OR selectedCertificates { name, fileUrl }
            const certs = certificateFiles || selectedCertificates;
            if (Array.isArray(certs)) {
                for (const cf of certs) {
                    if (cf) {
                        const fname = cf.filename || (cf.name ? `${cf.name}.pdf` : 'documento.pdf');
                        // Check for dataUrl or fileUrl being a data URI
                        const rawDataUrl = cf.dataUrl || (typeof cf.fileUrl === 'string' && cf.fileUrl.startsWith('data:') ? cf.fileUrl : null);
                        const remoteUrl = cf.fileUrl || (typeof cf.path === 'string' && cf.path.startsWith('http') ? cf.path : null);
                        if (typeof rawDataUrl === 'string') {
                            const parsed = parseDataUrl(rawDataUrl);
                            if (parsed) {
                                attachments.push({ filename: fname, content: Buffer.from(parsed.base64, 'base64'), contentType: parsed.mime });
                                console.log(`Attached certificate (Base64): ${fname}`);
                            }
                            else {
                                console.warn(`Failed to parse Data URI for certificate: ${fname}`);
                            }
                        }
                        else if (typeof remoteUrl === 'string' && remoteUrl.startsWith('http')) {
                            try {
                                const buffer = await fetchUrlToBuffer(remoteUrl);
                                attachments.push({ filename: fname, content: buffer });
                                console.log(`Attached certificate (URL): ${fname}`);
                            }
                            catch (fetchErr) {
                                console.error(`Failed to fetch certificate ${fname}:`, fetchErr);
                            }
                        }
                        else if (typeof cf.fileUrl === 'string' && cf.fileUrl.length > 50) {
                            attachments.push({ filename: fname, content: Buffer.from(cf.fileUrl, 'base64'), contentType: 'application/pdf' });
                            console.log(`Attached certificate (Raw Base64): ${fname}`);
                        }
                    }
                }
            }
            appendExtraEmailAttachments(extraAttachments, attachments);
            const attachmentList = attachments.map((item) => String(item.filename || 'Anexo'));
            const html = `
        <p>Olá, Prezados</p>
        <p>À ${escapeEmailHtml(client?.razaoSocial || '')}</p>
        <p>Espero que este email os encontre bem. <br/>
        Estamos entrando em contato para enviar os arquivos em relação à fatura referente à ${escapeEmailHtml(solutionSelect || client?.solutionSelect || 'serviços contratados')} </p>
        <ul>
          <li><strong>Título:</strong> ${escapeEmailHtml(title || '-')} </li>
          <li><strong>Valor:</strong> R$ ${Number(value || 0).toFixed(2)}</li>
          <li><strong>Conta para pagamento:</strong> ${escapeEmailHtml(bankAccount || 'Não informada')}</li>
          ${pixKey ? `<li><strong>Chave PIX:</strong> ${escapeEmailHtml(pixKey)}</li>` : ''}
        </ul>
        <p>${escapeEmailHtml(emailText).replace(/\r?\n/g, '<br />')}</p>
        ${attachmentList.length ? `<p><strong>Arquivos anexados:</strong></p><ul>${attachmentList.map((name) => `<li>${escapeEmailHtml(name)}</li>`).join('')}</ul>` : ''}
        <p>Atenciosamente, ${escapeEmailHtml(senderCompany || 'Blu Tecnologias')}. <br/>
        
        <br />
        <strong>Enviado utilizando o sistema Blu</strong></p>
        <p> Para dúvidas ou suporte, entre em contato conosco através dos nossos canais oficiais. </p>
        <p> Este é um email automático, por favor, não responda. </p>
      `;
            const mailOptions = {
                from: effectiveFrom,
                to,
                subject: `${title || 'Nova Notificação Financeira'}`,
                html,
                attachments,
            };
            console.log('sendBillingEmailHttp: sending mail', { to, from: effectiveFrom, attachments: attachments.length });
            try {
                await transporter.sendMail(mailOptions);
            }
            catch (sendErr) {
                console.error('sendBillingEmailHttp sendMail error:', sendErr && (sendErr.stack || sendErr));
                return res.status(500).json({ success: false, message: `sendMail error: ${sendErr?.message || 'unknown'}` });
            }
            if (reportFile && typeof reportFile === 'string' && clientId) {
                await saveReportToStorageAndDb(clientId, reportFile, `Relatório - ${title || 'Cobrança'}`, userId);
            }
            if (invoiceFile && typeof invoiceFile === 'string' && clientId) {
                await saveInvoiceToStorageAndDb(clientId, invoiceFile, value, userId);
            }
            return res.json({ success: true });
        }
        catch (err) {
            console.error('sendBillingEmailHttp error:', err && (err.stack || err));
            return res.status(500).json({ success: false, message: err?.message || 'Unknown error' });
        }
    });
});
exports.handleInboundEmail = functions.https.onRequest(async (req, res) => {
    if (req.method !== 'POST') {
        res.status(405).send('Method Not Allowed');
        return;
    }
    try {
        const { to, from, subject, text, html } = req.body;
        if (!to) {
            res.status(400).send('Missing "to" field');
            return;
        }
        // Simplify "to" to pure email if it's formatted like "Name <email@domain.com>"
        const match = to.match(/<([^>]+)>/);
        const toEmail = match ? match[1] : to;
        let userRecord;
        try {
            userRecord = await admin.auth().getUserByEmail(toEmail);
        }
        catch (e) {
            console.log(`Email rejected: No user found for ${toEmail}`);
            res.status(200).send('Ignored: recipient not registered');
            return;
        }
        const uid = userRecord.uid;
        await admin.firestore().collection(`users/${uid}/emails`).add({
            to,
            from: from || 'Desconhecido',
            subject: subject || 'Sem assunto',
            body: html || text || '',
            folder: 'inbox',
            read: false,
            timestamp: new Date().toISOString()
        });
        console.log(`Inbound email saved for user ${uid}`);
        res.status(200).send('Success');
    }
    catch (err) {
        console.error('handleInboundEmail error:', err);
        res.status(500).send('Internal Server Error');
    }
});
const normalizeMailRecipients = (value) => {
    const values = Array.isArray(value) ? value : typeof value === 'string' ? value.split(',') : [];
    return [...new Set(values.map((email) => String(email || '').trim().toLowerCase()).filter((email) => /^\S+@\S+\.\S+$/.test(email)))];
};
const companyAdministratorEmails = async (companyId) => {
    if (!companyId)
        return [];
    const firestore = admin.firestore();
    const emails = new Set();
    const userIds = new Set();
    const addEmail = (value) => normalizeMailRecipients(value).forEach((email) => emails.add(email));
    const addUserId = (value) => {
        const uid = String(value || '').trim();
        if (uid)
            userIds.add(uid);
    };
    if (companyId.startsWith('company-'))
        addUserId(companyId.slice('company-'.length));
    const companySnapshot = await firestore.collection('companies').doc(companyId).get().catch(() => null);
    const company = companySnapshot?.exists ? companySnapshot.data() || {} : {};
    ['adminEmail', 'ownerEmail', 'administratorEmail'].forEach((field) => addEmail(company[field]));
    ['ownerUserId', 'adminUserId', 'createdBy'].forEach((field) => addUserId(company[field]));
    const memberships = await firestore.collection('companyUsers').where('companyId', '==', companyId).limit(250).get().catch(() => null);
    memberships?.docs.forEach((membership) => {
        const value = membership.data();
        const role = String(value.role || value.userType || '').trim().toLocaleLowerCase('pt-BR');
        if (!['owner', 'proprietário', 'proprietario', 'administrator', 'administrador', 'company_owner', 'company_admin'].includes(role))
            return;
        addEmail(value.email);
        addUserId(value.userId || value.uid);
    });
    await Promise.all([...userIds].map(async (uid) => {
        const profile = await firestore.collection('users').doc(uid).get().catch(() => null);
        if (profile?.exists)
            addEmail(profile.data()?.email);
        try {
            addEmail((await admin.auth().getUser(uid)).email);
        }
        catch {
            // Perfis legados podem não possuir mais um registro correspondente no Auth.
        }
    }));
    return [...emails];
};
const dailyNotificationSlot = (companyId, date) => {
    let hash = 2166136261;
    for (const character of `${companyId}:${date}`) {
        hash ^= character.charCodeAt(0);
        hash = Math.imul(hash, 16777619);
    }
    // Um dos 26 intervalos de 30 minutos entre 08:00 e 20:30.
    return 16 + (Math.abs(hash) % 26);
};
const saoPauloClock = (value = new Date()) => {
    const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/Fortaleza', year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', hour12: false,
    }).formatToParts(value).reduce((result, part) => {
        result[part.type] = part.value;
        return result;
    }, {});
    return {
        date: `${parts.year}-${parts.month}-${parts.day}`,
        slot: Number(parts.hour) * 2 + (Number(parts.minute) >= 30 ? 1 : 0),
    };
};
const dailyCompanyAlertSummary = async (companyId) => {
    const firestore = admin.firestore();
    const [documents, products, collections] = await Promise.all([
        firestore.collection('companyDocuments').where('companyId', '==', companyId).limit(1000).get().catch(() => null),
        firestore.collection('products').where('companyId', '==', companyId).limit(1000).get().catch(() => null),
        firestore.collection('collections').where('companyId', '==', companyId).limit(1000).get().catch(() => null),
    ]);
    const today = new Date(`${saoPauloClock().date}T12:00:00-03:00`).getTime();
    const latestDocuments = new Map();
    documents?.docs.forEach((snapshot) => {
        const item = snapshot.data();
        const key = [item.legalEntityId || item.company || companyId, item.type || item.category || item.name || snapshot.id]
            .map((part) => String(part || '').trim().toLocaleLowerCase('pt-BR')).join(':');
        const timestamp = Date.parse(String(item.updatedAt || item.createdAt || item.issueDate || item.expiryDate || '')) || 0;
        const current = latestDocuments.get(key);
        const currentTimestamp = current ? Date.parse(String(current.updatedAt || current.createdAt || current.issueDate || current.expiryDate || '')) || 0 : -1;
        if (!current || timestamp >= currentTimestamp)
            latestDocuments.set(key, item);
    });
    let expiredDocuments = 0;
    let expiringDocuments = 0;
    latestDocuments.forEach((item) => {
        if (!item.expiryDate)
            return;
        const expiry = Date.parse(`${String(item.expiryDate).slice(0, 10)}T23:59:59-03:00`);
        if (!Number.isFinite(expiry))
            return;
        const days = Math.ceil((expiry - today) / 86400000);
        if (days < 0)
            expiredDocuments += 1;
        else if (days <= 7)
            expiringDocuments += 1;
    });
    const lowStock = products?.docs.filter((snapshot) => {
        const item = snapshot.data();
        return item.active !== false && item.type !== 'service' && Number(item.stockQuantity || 0) <= Number(item.minStock || 0);
    }).length || 0;
    const pendingCollections = collections?.docs.filter((snapshot) => {
        const status = String(snapshot.data().status || '').toLowerCase();
        return !['received', 'cancelled', 'canceled', 'deleted'].includes(status) && snapshot.data().deletedAt == null;
    }).length || 0;
    return { expiredDocuments, expiringDocuments, lowStock, pendingCollections };
};
exports.dispatchDailyCompanyNotificationDigests = functions.pubsub
    .schedule('every 30 minutes')
    .timeZone('America/Fortaleza')
    .onRun(async () => {
    const clock = saoPauloClock();
    const firestore = admin.firestore();
    const [memberships, companies, platformCustomers] = await Promise.all([
        firestore.collection('companyUsers').limit(3000).get().catch(() => null),
        firestore.collection('companies').limit(3000).get().catch(() => null),
        firestore.collection('platformCustomers').limit(3000).get().catch(() => null),
    ]);
    const companyIds = new Set();
    memberships?.docs.forEach((snapshot) => {
        const id = String(snapshot.data().companyId || '').trim();
        if (id)
            companyIds.add(id);
    });
    companies?.docs.forEach((snapshot) => {
        const item = snapshot.data();
        const id = String(item.ownerCompanyId || item.companyId || (snapshot.id.startsWith('company-') ? snapshot.id : '')).trim();
        if (id)
            companyIds.add(id);
        else if (item.ownerUserId)
            companyIds.add(`company-${String(item.ownerUserId)}`);
    });
    platformCustomers?.docs.forEach((snapshot) => companyIds.add(String(snapshot.data().companyId || snapshot.id)));
    let queued = 0;
    for (const companyId of companyIds) {
        if (dailyNotificationSlot(companyId, clock.date) !== clock.slot)
            continue;
        const recipients = await companyAdministratorEmails(companyId);
        if (!recipients.length)
            continue;
        const safeCompanyId = companyId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 180);
        const queueRef = firestore.collection('mail_queue').doc(`daily-company-notification_${safeCompanyId}_${clock.date}`);
        if ((await queueRef.get()).exists)
            continue;
        const summary = await dailyCompanyAlertSummary(companyId);
        const dashboardUrl = `${String(process.env.APP_PUBLIC_URL || 'https://blutecnologias.com.br').replace(/\/$/, '')}/#/admin/dashboard`;
        const subject = 'Seu resumo diário na Blu';
        const text = `Resumo diário: ${summary.expiredDocuments} documento(s) vencido(s), ${summary.expiringDocuments} próximo(s) do vencimento, ${summary.lowStock} alerta(s) de estoque e ${summary.pendingCollections} cobrança(s) pendente(s). Acesse ${dashboardUrl}`;
        const html = `<div style="font-family:Arial,sans-serif;color:#0f172a;line-height:1.6"><h2 style="margin:0 0 8px">Seu resumo diário na Blu</h2><p>Confira rapidamente o que merece sua atenção hoje:</p><ul><li><strong>${summary.expiredDocuments}</strong> documento(s) vencido(s)</li><li><strong>${summary.expiringDocuments}</strong> documento(s) próximo(s) do vencimento</li><li><strong>${summary.lowStock}</strong> alerta(s) de estoque</li><li><strong>${summary.pendingCollections}</strong> cobrança(s) pendente(s)</li></ul><p><a href="${dashboardUrl}" style="display:inline-block;padding:12px 18px;border-radius:10px;background:#0ea5e9;color:white;text-decoration:none;font-weight:bold">Abrir a Blu</a></p><p style="font-size:12px;color:#64748b">Este é o único resumo automático enviado hoje para esta empresa.</p></div>`;
        try {
            await queueRef.create({
                companyId,
                to: [recipients[0]],
                bcc: recipients.slice(1),
                notifyCompanyAdmin: false,
                notificationType: 'dailyCompanyDigest',
                notificationDate: clock.date,
                message: { subject, text, html },
                createdAt: admin.firestore.FieldValue.serverTimestamp(),
            });
            queued += 1;
        }
        catch (error) {
            if (Number(error?.code) !== 6 && String(error?.code) !== '6')
                console.error('Unable to queue daily company notification', companyId, error);
        }
    }
    return { queued, date: clock.date, slot: clock.slot };
});
exports.processFirestoreMailQueue = functions.firestore.document('mail_queue/{pushId}').onCreate(async (snapshot, context) => {
    const mailData = snapshot.data();
    const pushId = context.params.pushId;
    // Prevent processing if already processed or missing basic info
    if (!mailData || mailData.delivery || !mailData.to || !mailData.message) {
        console.log(`Skipping mailQueue ${pushId}: invalid or already processed.`);
        return null;
    }
    const { to, message, userId } = mailData;
    const { subject, html, text, attachments } = message;
    // Mark as processing
    await snapshot.ref.update({
        delivery: {
            state: 'PROCESSING',
            startTime: admin.firestore.FieldValue.serverTimestamp()
        }
    });
    try {
        let transporter = null;
        let computedFrom = 'Eu <contato@blutecnologias.com>';
        // Se o userId foi enviado na fila (como feito pelo EmailComposer do Webmail)
        if (userId) {
            const userSmtpSnap = await admin.firestore().doc(`users/${userId}/settings/smtp`).get();
            const smtpSettings = userSmtpSnap.data();
            if (smtpSettings && smtpSettings.host && smtpSettings.port && smtpSettings.user && smtpSettings.pass) {
                // Criar transporter customizado para este usuário
                transporter = nodemailer.createTransport({
                    host: smtpSettings.host,
                    port: Number(smtpSettings.port),
                    secure: Number(smtpSettings.port) === 465,
                    auth: {
                        user: smtpSettings.user,
                        pass: smtpSettings.pass
                    }
                });
                // Buscar o nome de exibição do usuário ou fallback pro email
                const userProfSnap = await admin.firestore().doc(`users/${userId}`).get();
                const userProfile = userProfSnap.data();
                const displName = userProfile?.displayName || smtpSettings.user;
                computedFrom = `${displName} <${smtpSettings.user}>`;
            }
        }
        // Fallback para getTransporter global caso o SMTP do usuário não exista ou não seja do Webmail
        if (!transporter) {
            const globalSmtp = getTransporter();
            transporter = globalSmtp.transporter;
            computedFrom = globalSmtp.from;
        }
        if (!transporter) {
            throw new Error('SMTP configuration missing: cannot dispatch email.');
        }
        const primaryRecipients = normalizeMailRecipients(to);
        const existingCc = normalizeMailRecipients(mailData.cc);
        const existingBcc = normalizeMailRecipients(mailData.bcc);
        const mailOptions = {
            from: computedFrom,
            to: primaryRecipients.join(','),
            subject: subject || 'Sem assunto',
            html: html || '',
            text: text || ''
        };
        if (existingCc.length)
            mailOptions.cc = existingCc.join(',');
        const bccRecipients = existingBcc;
        if (bccRecipients.length)
            mailOptions.bcc = bccRecipients.join(',');
        if (attachments && Array.isArray(attachments)) {
            mailOptions.attachments = attachments.map((att) => {
                // Simple case: attach directly using path as the dataUrl string
                if (typeof att.path === 'string' && att.path.startsWith('data:')) {
                    return { path: att.path, filename: att.filename };
                }
                return att;
            });
        }
        const info = await transporter.sendMail(mailOptions);
        console.log(`Successfully dispatched email ${pushId}: ${info.messageId}`);
        // Mark as success
        await snapshot.ref.update({
            delivery: {
                state: 'SUCCESS',
                endTime: admin.firestore.FieldValue.serverTimestamp(),
                info: info.response || 'OK'
            }
        });
        return null;
    }
    catch (error) {
        console.error(`Error sending email ${pushId}:`, error);
        // Mark as error
        await snapshot.ref.update({
            delivery: {
                state: 'ERROR',
                endTime: admin.firestore.FieldValue.serverTimestamp(),
                error: error.message || String(error)
            }
        });
        return null;
    }
});
exports.mutateFiscalDocument = functions.https.onCall(async (payload, context) => {
    if (!context.auth)
        throw new functions.https.HttpsError("unauthenticated", "Faça login para continuar.");
    const membership = await financialMembership(context.auth.uid);
    const action = String(payload?.action || "");
    const id = String(payload?.id || "");
    const input = cleanFinancialValue(payload?.value || {});
    if (!["create", "update"].includes(action))
        throw new functions.https.HttpsError("invalid-argument", "Ação inválida.");
    await requireFinancialPermission(membership, action === "create" ? "createFiscalDocument" : "editFiscalDocument");
    const gross = Number(input.grossAmountCents);
    const discount = Number(input.discountCents || 0);
    const tax = Number(input.taxAmountCents || 0);
    const withholding = Number(input.withholdingAmountCents || 0);
    const net = gross - discount - withholding;
    if (!String(input.number || "").trim() || !String(input.issuerName || "").trim() || !String(input.recipientName || "").trim() || !Number.isSafeInteger(gross) || gross < 0 || net < 0) {
        throw new functions.https.HttpsError("invalid-argument", "Número, emissor, tomador e valores são obrigatórios.");
    }
    const duplicates = await admin.firestore().collection("fiscalDocuments").where("companyId", "==", membership.companyId).where("number", "==", String(input.number)).get();
    const duplicate = duplicates.docs.find((item) => item.id !== id && ((input.accessKey && item.data().accessKey === input.accessKey) || (item.data().series === input.series && item.data().issuerName === input.issuerName)));
    if (duplicate)
        throw new functions.https.HttpsError("already-exists", "Já existe uma nota com a mesma chave ou combinação de número, série e emissor.");
    const ref = id ? admin.firestore().collection("fiscalDocuments").doc(id) : admin.firestore().collection("fiscalDocuments").doc();
    const existingTaxes = await admin.firestore()
        .collection("taxRecords")
        .where("companyId", "==", membership.companyId)
        .where("fiscalDocumentId", "==", ref.id)
        .where("originType", "==", "fiscalDocument")
        .get();
    await admin.firestore().runTransaction(async (tx) => {
        const snap = await tx.get(ref);
        const before = snap.exists ? snap.data() : null;
        if (action === "update" && (!snap.exists || before?.companyId !== membership.companyId))
            throw new functions.https.HttpsError("not-found", "Nota fiscal não encontrada.");
        if (before && ["authorized", "cancelled", "replaced"].includes(before.status))
            throw new functions.https.HttpsError("failed-precondition", "Esta nota não pode ser editada livremente.");
        const now = new Date().toISOString();
        const after = {
            ...input,
            companyId: membership.companyId,
            netAmountCents: net,
            taxAmountCents: tax,
            withholdingAmountCents: withholding,
            receiptUrls: Array.isArray(input.receiptUrls) ? input.receiptUrls : [],
            createdAt: before?.createdAt || now,
            createdBy: before?.createdBy || context.auth.uid,
            updatedAt: now,
            updatedBy: context.auth.uid,
            version: Number(before?.version || 0) + 1,
        };
        tx.set(ref, after, { merge: false });
        existingTaxes.docs.forEach((item) => tx.delete(item.ref));
        const fiscalOrigin = {
            companyId: membership.companyId,
            fiscalDocumentId: ref.id,
            fiscalDocumentNumber: String(after.number || ""),
            fiscalDocumentKey: String(after.accessKey || ""),
            contractId: after.contractId || "",
            contractName: after.contractName || "",
            projectId: after.projectId || "",
            projectName: after.projectName || "",
            organizationId: after.organizationId || "",
            organizationName: after.organizationName || after.recipientName || "",
            competence: after.competence || String(after.issueDate || now).slice(0, 7),
            calculationBaseCents: gross,
            rateBasisPoints: 0,
            paidAmountCents: 0,
            dueDate: after.issueDate || now.slice(0, 10),
            guideUrl: "",
            receiptUrl: "",
            alertDays: 7,
            ruleName: "Informado na nota fiscal",
            ruleSnapshot: { source: "fiscalDocument", fiscalDocumentId: ref.id },
            calculationDescription: "Registro criado automaticamente a partir dos campos tributários da nota fiscal.",
            originType: "fiscalDocument",
            originId: ref.id,
            manuallyReviewed: false,
            closedPeriod: false,
            createdAt: now,
            createdBy: context.auth.uid,
            updatedAt: now,
            updatedBy: context.auth.uid,
            version: 1,
        };
        if (tax > 0) {
            tx.set(admin.firestore().collection("taxRecords").doc(`${ref.id}_estimated_tax`), {
                ...fiscalOrigin,
                taxKind: "other",
                taxName: "Tributos da nota fiscal",
                estimatedAmountCents: tax,
                withheldAmountCents: 0,
                status: "estimated",
            });
        }
        if (withholding > 0) {
            tx.set(admin.firestore().collection("taxRecords").doc(`${ref.id}_withholding`), {
                ...fiscalOrigin,
                taxKind: "other",
                taxName: "Retenções da nota fiscal",
                estimatedAmountCents: withholding,
                withheldAmountCents: withholding,
                status: "withheld",
            });
        }
        tx.set(admin.firestore().collection("financialAuditLogs").doc(), { companyId: membership.companyId, action, entityType: "fiscalDocument", entityId: ref.id, userId: context.auth.uid, createdAt: now, before, after });
    });
    return { id: ref.id };
});
exports.commandFiscalDocument = functions.https.onCall(async (payload, context) => { if (!context.auth)
    throw new functions.https.HttpsError('unauthenticated', 'Faça login para continuar.'); const membership = await financialMembership(context.auth.uid), id = String(payload?.id || ''), action = String(payload?.action || ''), reason = String(payload?.reason || '').trim(), protocol = String(payload?.protocol || '').trim(); if (!id || id.startsWith('legacy:') || !['cancel', 'replace', 'send'].includes(action))
    throw new functions.https.HttpsError('invalid-argument', 'Comando inválido.'); await requireFinancialPermission(membership, action === 'cancel' ? 'cancelFiscalDocument' : 'sendFiscalDocument'); if (action === 'cancel' && (!reason || !protocol))
    throw new functions.https.HttpsError('invalid-argument', 'Cancelamento exige justificativa e protocolo.'); if (action === 'replace' && !String(payload?.replacementDocumentId || ''))
    throw new functions.https.HttpsError('invalid-argument', 'Informe a nota substituta.'); if (action === 'send')
    throw new functions.https.HttpsError('failed-precondition', 'A integração nacional NFS-e ainda não está pronta para emissão. Configure os dados fiscais municipais, instale o certificado A1 no backend e conclua a geração/assinatura da DPS antes de emitir. A nota não foi marcada como enviada.'); const ref = admin.firestore().collection('fiscalDocuments').doc(id); await admin.firestore().runTransaction(async (tx) => { const snap = await tx.get(ref); if (!snap.exists || snap.data()?.companyId !== membership.companyId)
    throw new functions.https.HttpsError('not-found', 'Nota fiscal não encontrada.'); const before = snap.data(), now = new Date().toISOString(), after = action === 'cancel' ? { status: 'cancelled', cancellationReason: reason, cancellationProtocol: protocol } : { status: 'replaced', replacementDocumentId: String(payload.replacementDocumentId) }; tx.update(ref, { ...after, updatedAt: now, updatedBy: context.auth.uid, version: Number(before.version || 0) + 1 }); if (action === 'replace') {
    const replacement = admin.firestore().collection('fiscalDocuments').doc(String(payload.replacementDocumentId)), replacementSnap = await tx.get(replacement);
    if (!replacementSnap.exists || replacementSnap.data()?.companyId !== membership.companyId)
        throw new functions.https.HttpsError('not-found', 'Nota substituta não encontrada.');
    tx.update(replacement, { replacedDocumentId: id, updatedAt: now, updatedBy: context.auth.uid });
} tx.set(admin.firestore().collection('financialAuditLogs').doc(), { companyId: membership.companyId, action, entityType: 'fiscalDocument', entityId: id, userId: context.auth.uid, createdAt: now, before, after }); }); return { id }; });
var serviceScheduling_1 = require("./serviceScheduling");
Object.defineProperty(exports, "serviceScheduling", { enumerable: true, get: function () { return serviceScheduling_1.serviceScheduling; } });
//# sourceMappingURL=index.js.map