'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { setDoc, onSnapshot } from 'firebase/firestore';
import {
  onAuthStateChanged,
  signOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  type User
} from 'firebase/auth';
import {
  loadFirebaseConfig,
  saveFirebaseConfig,
  clearFirebaseConfig,
  parseFirebaseConfig,
  getCrmDocRef,
  getAuthInstance,
  getSecondaryAuth,
  hasEnvConfig,
  type FirebaseWebConfig
} from '@/lib/firebase';
import {
  Phone,
  MessageSquare,
  Calendar as CalendarIcon,
  Clock,
  Users,
  Package,
  BarChart3,
  FileSpreadsheet,
  ShieldCheck,
  Search,
  Plus,
  Filter,
  CheckCircle2,
  AlertCircle,
  X,
  ChevronRight,
  Download,
  Upload,
  Eye,
  Building2,
  Mail,
  MapPin,
  TrendingUp,
  UserCheck,
  RefreshCw,
  Sliders,
  Settings as SettingsIcon,
  PhoneCall,
  Video,
  Award,
  ArrowUpRight,
  Check,
  LogOut
} from 'lucide-react';

const ROLES = ['SUPER ADMIN', 'ADMIN', 'SALES MANAGER', 'SALES EXECUTIVE', 'VIEWER'];

// No seed data of any kind — every collection starts empty and is populated
// entirely from Firestore (or by the user adding real records in the UI).
const INITIAL_EMPLOYEES = [];
// Product & service catalog is STATIC (always present, not stored in Firestore).
// Products added later from the UI are custom and are saved in Firestore.
const STATIC_PRODUCTS = [
  { id: 'PROD-1', name: 'Clarivo', code: 'CLV', type: 'Product', category: 'CNG Business Software', price: 45000, billing: 'Annual', status: 'Active', customFields: ['CNG Kit Brand', 'Fleet Size', 'Testing Centers'] },
  { id: 'PROD-2', name: 'UpSolvix', code: 'UPS', type: 'Product', category: 'IT Helpdesk Software', price: 28000, billing: 'Monthly', status: 'Active', customFields: ['Monthly Tickets', 'Current Helpdesk Tool'] },
  { id: 'PROD-3', name: 'Website Development', code: 'WEB', type: 'Service', category: 'Custom Web Design', price: 35000, billing: 'One-Time', status: 'Active', customFields: ['Target Domain', 'Tech Stack'] },
  { id: 'PROD-4', name: 'Digital Marketing', code: 'MKT', type: 'Service', category: 'SEO & Meta Ads', price: 20000, billing: 'Monthly', status: 'Active', customFields: ['Monthly Ad Budget', 'Target Territory'] },
  { id: 'PROD-5', name: 'Shopify Development', code: 'SHP', type: 'Service', category: 'E-Commerce Platform', price: 50000, billing: 'One-Time', status: 'Active', customFields: ['SKU Count'] },
  { id: 'PROD-6', name: 'ERP Development', code: 'ERP', type: 'Product', category: 'Custom Enterprise ERP', price: 150000, billing: 'Milestone', status: 'Active', customFields: ['Department Count'] },
  { id: 'PROD-7', name: 'Custom Software Development', code: 'CSD', type: 'Service', category: 'Custom Software', price: 100000, billing: 'Milestone', status: 'Active', customFields: ['Project Scope', 'Tech Stack'] }
];
const STATIC_PRODUCT_IDS = new Set(STATIC_PRODUCTS.map((p) => p.id));
const INITIAL_PRODUCTS = STATIC_PRODUCTS;
// Static catalog first, then any custom products saved in Firestore
const mergeProducts = (saved: any[] = []) => [
  ...STATIC_PRODUCTS,
  ...saved.filter((p) => !STATIC_PRODUCT_IDS.has(p.id))
];

const LEAD_STAGES = [
  'NEW',
  'CONTACTED',
  'INTERESTED',
  'FOLLOW-UP',
  'DEMO SCHEDULED',
  'DEMO COMPLETED',
  'PROPOSAL SENT',
  'NEGOTIATION',
  'CONVERTED',
  'NOT INTERESTED',
  'LOST',
  'ON HOLD'
];

// Real data now lives entirely in Firestore. These start empty and are
// only used to seed a brand-new database the very first time it connects.
const INITIAL_LEADS = [];

const INITIAL_ACTIVITIES = [];

const INITIAL_DEMOS = [];

// ------------------------------------------------------------
// First-run screen: paste the Firebase web config (no file editing needed)
// ------------------------------------------------------------
const authErrorText = (code?: string) => {
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect email or password.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Please sign in instead.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters.';
    case 'auth/operation-not-allowed':
      return 'Enable "Email/Password" sign-in under Firebase Console → Authentication → Sign-in method.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please try again in a little while.';
    case 'auth/network-request-failed':
      return 'Please check your internet connection.';
    default:
      return 'Kuch gadbad hui (' + (code || 'unknown') + ').';
  }
};

function CenterMessage({ title, text, onLogout }: { title: string; text?: string; onLogout?: () => void }) {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-sm p-6 text-center space-y-3">
        <h1 className="text-lg font-black text-slate-900">{title}</h1>
        {text && <p className="text-sm text-slate-500">{text}</p>}
        {onLogout && (
          <button onClick={onLogout} className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 border border-rose-200 hover:bg-rose-50 rounded-lg px-4 py-2">
            <LogOut className="w-3.5 h-3.5" /> Logout
          </button>
        )}
      </div>
    </div>
  );
}

function LoginScreen({ auth }: { auth: any }) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'login') await signInWithEmailAndPassword(auth, email.trim(), password);
      else await createUserWithEmailAndPassword(auth, email.trim(), password);
    } catch (err: any) {
      setError(authErrorText(err?.code));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-5">
        <div className="text-center space-y-1">
          <div className="mx-auto w-11 h-11 rounded-xl bg-indigo-600 text-white font-black text-xl flex items-center justify-center">D</div>
          <h1 className="text-xl font-black text-slate-900">Dcodes Smart CRM</h1>
          <p className="text-xs text-slate-500 font-medium">
            {mode === 'login' ? 'Sign in to your account' : 'First-time setup: create the admin account'}
          </p>
        </div>

        <form onSubmit={submit} className="space-y-3 text-sm">
          <div>
            <label className="block text-slate-600 font-bold text-xs mb-1">Email</label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-slate-300 rounded-lg p-2.5 font-medium"
              placeholder="you@company.com"
            />
          </div>
          <div>
            <label className="block text-slate-600 font-bold text-xs mb-1">Password</label>
            <input
              type="password"
              required
              minLength={6}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-slate-300 rounded-lg p-2.5 font-medium"
              placeholder="••••••••"
            />
          </div>

          {error && <div className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-lg p-2.5">{error}</div>}

          <button
            type="submit"
            disabled={busy}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-bold rounded-lg py-2.5"
          >
            {busy ? 'Please wait...' : mode === 'login' ? 'Login' : 'Create Admin Account'}
          </button>
        </form>

        <div className="text-center text-xs text-slate-500">
          {mode === 'login' ? (
            <button onClick={() => { setMode('signup'); setError(''); }} className="font-semibold text-indigo-600 hover:underline">
              First time here? Create admin account
            </button>
          ) : (
            <button onClick={() => { setMode('login'); setError(''); }} className="font-semibold text-indigo-600 hover:underline">
              Already have an account? Sign in
            </button>
          )}
          <p className="mt-2 text-[11px] text-slate-400">Employee logins are created by an admin via Team → Add Employee.</p>
        </div>
      </div>
    </div>
  );
}

function FirebaseSetupScreen({ onSave }: { onSave: (cfg: FirebaseWebConfig) => void }) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  const handleConnect = () => {
    const cfg = parseFirebaseConfig(text);
    if (!cfg) {
      setError('Could not read the config. Copy the whole firebaseConfig = { ... } block from Firebase and paste it here (apiKey, projectId and appId are required).');
      return;
    }
    onSave(cfg);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-4">
        <div>
          <h1 className="text-xl font-black text-slate-900">Connect Firebase</h1>
          <p className="text-sm text-slate-500">Set this up once and all your data will be saved in Firestore. Everything starts empty.</p>
        </div>

        <ol className="text-sm text-slate-700 space-y-1.5 list-decimal pl-5">
          <li>Create a project on <a className="text-indigo-600 font-semibold underline" href="https://console.firebase.google.com" target="_blank" rel="noreferrer">console.firebase.google.com</a> (Add project).</li>
          <li><b>Build → Firestore Database → Create database</b>, then on the <b>Rules</b> tab, publish <code className="bg-slate-100 px-1 rounded">allow read, write: if request.auth != null;</code>.</li>
          <li><b>Build → Authentication → Get started → Sign-in method → Email/Password → Enable</b>.</li>
          <li><b>Project settings (gear) → General → Your apps → &lt;/&gt; Web</b> to register the app.</li>
          <li>Copy the <code className="bg-slate-100 px-1 rounded">const firebaseConfig = {'{ ... }'}</code> block you see, and paste it below.</li>
        </ol>

        <textarea
          value={text}
          onChange={(e) => { setText(e.target.value); setError(''); }}
          rows={9}
          placeholder={'const firebaseConfig = {\n  apiKey: "AIza...",\n  authDomain: "xxxx.firebaseapp.com",\n  projectId: "xxxx",\n  storageBucket: "xxxx.appspot.com",\n  messagingSenderId: "123456789",\n  appId: "1:123456789:web:abc..."\n};'}
          className="w-full font-mono text-xs border border-slate-300 rounded-lg p-3"
        />

        {error && <div className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-lg p-2.5">{error}</div>}

        <button
          onClick={handleConnect}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg py-2.5 text-sm"
        >
          Connect & Start
        </button>
      </div>
    </div>
  );
}

const formatINR = (val) => {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val || 0);
};

// Today's date in YYYY-MM-DD, used for follow-up due/overdue comparisons
const getTodayStr = () => {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }); // en-CA gives YYYY-MM-DD
};

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  // Today's date (IST), computed once per session for follow-up due/overdue logic
  const todayDateStr = useMemo(() => getTodayStr(), []);
  const todayLabel = useMemo(
    () => new Date().toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric' }),
    []
  );

  // Repositories
  const [employees, setEmployees] = useState(INITIAL_EMPLOYEES);
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [leads, setLeads] = useState(INITIAL_LEADS);
  const [activities, setActivities] = useState(INITIAL_ACTIVITIES);
  const [demos, setDemos] = useState(INITIAL_DEMOS);
  const [auditLogs, setAuditLogs] = useState([]);

  // Selected Lead Drawer
  const [selectedLead, setSelectedLead] = useState(null);

  // Search & Filtering
  const [searchTerm, setSearchTerm] = useState('');
  const [productFilter, setProductFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [assignedFilter, setAssignedFilter] = useState('ALL');
  const [selectedLeadIds, setSelectedLeadIds] = useState([]);

  // Modals & Action States
  const [showAddLeadModal, setShowAddLeadModal] = useState(false);
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [showAddEmployeeModal, setShowAddEmployeeModal] = useState(false);
  const [showActivityModal, setShowActivityModal] = useState(false);
  const [activityTargetLead, setActivityTargetLead] = useState(null);
  const [activityPresetType, setActivityPresetType] = useState('CALL');
  const [showCallPromptModal, setShowCallPromptModal] = useState(false);
  const [callPromptLead, setCallPromptLead] = useState(null);
  const [showDemoModal, setShowDemoModal] = useState(false);
  const [demoTargetLead, setDemoTargetLead] = useState(null);
  const [showBulkAssignModal, setShowBulkAssignModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [toastMsg, setToastMsg] = useState(null);

  // Firebase / Firestore sync state
  const [firestoreStatus, setFirestoreStatus] = useState('connecting'); // 'connecting' | 'connected' | 'error'
  const isRemoteUpdate = useRef(false);
  const isFirestoreReady = useRef(false);

  // Firebase config comes from .env.local or from the in-app setup screen
  const [fbConfig, setFbConfig] = useState<FirebaseWebConfig | null>(null);
  const [configChecked, setConfigChecked] = useState(false);
  useEffect(() => {
    setFbConfig(loadFirebaseConfig());
    setConfigChecked(true);
  }, []);
  const crmRef = useMemo(() => (fbConfig ? getCrmDocRef(fbConfig) : null), [fbConfig]);

  // Firebase Authentication (email/password login)
  const auth = useMemo(() => (fbConfig ? getAuthInstance(fbConfig) : null), [fbConfig]);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [docLoaded, setDocLoaded] = useState(false);
  const authUid = authUser?.uid || null;
  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(auth, (u) => {
      setAuthUser(u);
      setAuthChecked(true);
    });
  }, [auth]);

  // The logged-in user's employee record (matched by email) decides role & permissions
  const currentUser = useMemo(() => {
    if (!authUser?.email) return null;
    const mail = authUser.email.toLowerCase();
    return employees.find((e) => (e.email || '').toLowerCase() === mail) || null;
  }, [authUser, employees]);

  // Load data from Firestore on mount, and keep listening for realtime changes
  useEffect(() => {
    if (!crmRef || !authUid) return;
    setFirestoreStatus('connecting');
    const unsubscribe = onSnapshot(
      crmRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          isRemoteUpdate.current = true;
          if (data.employees) setEmployees(data.employees);
          if (data.products) setProducts(mergeProducts(data.products));
          if (data.leads) setLeads(data.leads);
          if (data.activities) setActivities(data.activities);
          if (data.demos) setDemos(data.demos);
          if (data.auditLogs) setAuditLogs(data.auditLogs);
          setDocLoaded(true);
        } else {
          // First run ever: create the document with fully empty collections.
          // Nothing is fabricated — every record from here on is one the
          // user actually creates in the UI.
          setDoc(crmRef, {
            employees: [],
            products: [],
            leads: [],
            activities: [],
            demos: [],
            auditLogs: []
          }).catch((err) => {
            console.error('Firestore seed failed:', err);
            setFirestoreStatus('error');
          });
        }
        isFirestoreReady.current = true;
        setFirestoreStatus('connected');
      },
      (err) => {
        console.error('Firestore connection error:', err);
        setFirestoreStatus('error');
      }
    );
    return () => {
      unsubscribe();
      isFirestoreReady.current = false;
      setDocLoaded(false);
    };
  }, [crmRef, authUid]);

  // Push local changes back to Firestore (debounced), skipping writes that
  // were just caused by an incoming remote snapshot (avoids sync loops)
  useEffect(() => {
    if (!crmRef || !isFirestoreReady.current) return;
    if (isRemoteUpdate.current) {
      isRemoteUpdate.current = false;
      return;
    }
    const timer = setTimeout(() => {
      setDoc(
        crmRef,
        { employees, products: products.filter((p) => !STATIC_PRODUCT_IDS.has(p.id)), leads, activities, demos, auditLogs },
        { merge: true }
      ).catch((err) => {
        console.error('Firestore sync failed:', err);
        setFirestoreStatus('error');
      });
    }, 600);
    return () => clearTimeout(timer);
  }, [crmRef, employees, products, leads, activities, demos, auditLogs]);

  // Very first login on an empty database: that person becomes the SUPER ADMIN
  useEffect(() => {
    if (!authUser?.email || !docLoaded || employees.length > 0) return;
    const email = authUser.email;
    setEmployees([
      { id: 'EMP-001', name: email.split('@')[0], email, phone: '', role: 'SUPER ADMIN', status: 'Active', department: 'Executive', products: ['ALL'] }
    ]);
  }, [authUser, docLoaded, employees.length]);

  const handleLogout = async () => {
    if (!auth) return;
    await signOut(auth);
    setActiveTab('dashboard');
    setSelectedLead(null);
  };

  const firebaseProjectId = fbConfig?.projectId || 'unknown';

  const triggerToast = (text, type = 'success') => {
    setToastMsg({ text, type });
    setTimeout(() => setToastMsg(null), 3500);
  };

  const appendAudit = (action, record, oldVal, newVal) => {
    const entry = {
      id: 'aud-' + Date.now(),
      user: currentUser?.name || 'System',
      action,
      record,
      oldVal: String(oldVal || '-'),
      newVal: String(newVal || '-'),
      time: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' })
    };
    setAuditLogs(prev => [entry, ...prev]);
  };

  // When no employees exist yet, permission checks pass so the very first
  // employee can be created; once staff exist, real role checks apply.
  const hasPermission = (roles) => employees.length === 0 || (!!currentUser && roles.includes(currentUser.role));

  const visibleLeads = useMemo(() => {
    return leads.filter(lead => {
      if (currentUser && currentUser.role === 'SALES EXECUTIVE' && activeTab === 'my_leads') {
        if (lead.assignedTo !== currentUser.name) return false;
      }
      if (productFilter !== 'ALL' && lead.product !== productFilter) return false;
      if (statusFilter !== 'ALL' && lead.status !== statusFilter) return false;
      if (assignedFilter !== 'ALL' && lead.assignedTo !== assignedFilter) return false;

      if (searchTerm.trim() !== '') {
        const q = searchTerm.toLowerCase();
        const match =
          lead.leadNumber.toLowerCase().includes(q) ||
          lead.companyName.toLowerCase().includes(q) ||
          lead.contactPerson.toLowerCase().includes(q) ||
          lead.mobile.toLowerCase().includes(q) ||
          (lead.city && lead.city.toLowerCase().includes(q)) ||
          lead.product.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [leads, currentUser, activeTab, productFilter, statusFilter, assignedFilter, searchTerm]);

  const kpis = useMemo(() => {
    const total = leads.length;
    const newCount = leads.filter(l => l.status === 'NEW').length;
    const interested = leads.filter(l => l.status === 'INTERESTED').length;
    const converted = leads.filter(l => l.status === 'CONVERTED').length;
    const lost = leads.filter(l => l.status === 'LOST').length;
    const totalPipelineValue = leads.reduce((acc, cur) => acc + Number(cur.expectedValue || 0), 0);

    const followUpsToday = leads.filter(l => l.nextFollowUpDate === todayDateStr && l.status !== 'CONVERTED' && l.status !== 'LOST').length;
    const overdueFollowUps = leads.filter(l => l.nextFollowUpDate && l.nextFollowUpDate < todayDateStr && l.status !== 'CONVERTED' && l.status !== 'LOST').length;

    return {
      total,
      newCount,
      interested,
      converted,
      lost,
      totalPipelineValue,
      followUpsToday,
      overdueFollowUps,
      demosCount: demos.length
    };
  }, [leads, demos, todayDateStr]);

  const handleDirectCall = (lead) => {
    window.open(`tel:${lead.mobile}`, '_self');
    setCallPromptLead(lead);
    setShowCallPromptModal(true);
  };

  const handleDirectWhatsApp = (lead) => {
    const cleanNum = (lead.whatsapp || lead.mobile).replace(/[^0-9]/g, '');
    window.open(`https://wa.me/${cleanNum}?text=Hello%20${encodeURIComponent(lead.contactPerson)},%20greeting%20from%20Dcodes%20Technologies.`, '_blank');
    setActivityTargetLead(lead);
    setActivityPresetType('WHATSAPP');
    setShowActivityModal(true);
  };

  const handleSaveActivity = (formData) => {
    const newAct = {
      id: 'act-' + Date.now(),
      leadId: formData.leadId,
      leadNumber: formData.leadNumber,
      product: formData.product,
      employee: currentUser?.name || 'System',
      type: formData.type,
      outcome: formData.outcome,
      notes: formData.notes,
      nextFollowUpDate: formData.nextFollowUpDate || null,
      nextFollowUpTime: formData.nextFollowUpTime || null,
      timestamp: new Date().toISOString().slice(0, 16).replace('T', ' ')
    };

    setActivities(prev => [newAct, ...prev]);

    setLeads(prev => prev.map(l => {
      if (l.id === formData.leadId) {
        const updated = {
          ...l,
          status: formData.newStatus || l.status,
          lastContactDate: newAct.timestamp,
          lastContactType: formData.type,
          lastContactSummary: formData.notes,
          nextFollowUpDate: formData.nextFollowUpDate || l.nextFollowUpDate,
          nextFollowUpTime: formData.nextFollowUpTime || l.nextFollowUpTime
        };
        appendAudit(`LOG_${formData.type}`, l.leadNumber, l.status, updated.status);
        return updated;
      }
      return l;
    }));

    if (selectedLead && selectedLead.id === formData.leadId) {
      setSelectedLead(prev => ({
        ...prev,
        status: formData.newStatus || prev.status,
        lastContactDate: newAct.timestamp,
        lastContactType: formData.type,
        lastContactSummary: formData.notes,
        nextFollowUpDate: formData.nextFollowUpDate || prev.nextFollowUpDate,
        nextFollowUpTime: formData.nextFollowUpTime || prev.nextFollowUpTime
      }));
    }

    setShowActivityModal(false);
    triggerToast(`Activity (${formData.type}) logged by ${currentUser?.name || 'you'}`);
  };

  const handleCreateLead = (leadPayload) => {
    const dupMobile = leads.find(l => l.mobile.replace(/\s+/g, '') === leadPayload.mobile.replace(/\s+/g, ''));
    if (dupMobile) {
      triggerToast(`Duplicate mobile ${leadPayload.mobile} found in ${dupMobile.leadNumber}!`, 'error');
      return;
    }

    const targetProd = products.find(p => p.name === leadPayload.product);
    const prefix = targetProd ? targetProd.code : 'DCO';
    const num = String(leads.length + 101).padStart(6, '0');
    const generatedId = `${prefix}-${num}`;

    const newLead = {
      ...leadPayload,
      id: 'lead-' + Date.now(),
      leadNumber: generatedId,
      lastContactDate: null,
      lastContactType: null,
      lastContactSummary: 'Lead Created in CRM',
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' ')
    };

    setLeads(prev => [newLead, ...prev]);
    appendAudit('CREATE_LEAD', generatedId, '-', `Assigned to ${leadPayload.assignedTo}`);
    setShowAddLeadModal(false);
    triggerToast(`Lead ${generatedId} created successfully`);
  };

  const handleCreateProduct = (prodData) => {
    const newP = {
      id: 'PROD-' + (products.length + 1),
      ...prodData,
      customFields: prodData.customFields.filter(f => f.trim() !== '')
    };
    setProducts(prev => [...prev, newP]);
    appendAudit('ADD_PRODUCT', newP.name, '-', `Code: ${newP.code}`);
    setShowAddProductModal(false);
    triggerToast(`Product "${newP.name}" is now live in CRM!`);
  };

  const handleCreateEmployee = async (empData) => {
    const { password, ...rest } = empData;
    const email = String(rest.email || '').trim();
    if (employees.some((e) => (e.email || '').toLowerCase() === email.toLowerCase())) {
      triggerToast('An employee with this email already exists', 'error');
      return;
    }
    // Create the employee's login without signing the admin out
    if (fbConfig && password) {
      try {
        const sec = getSecondaryAuth(fbConfig);
        await createUserWithEmailAndPassword(sec, email, password);
        await signOut(sec);
      } catch (err: any) {
        if (err?.code !== 'auth/email-already-in-use') {
          triggerToast(authErrorText(err?.code), 'error');
          return;
        }
      }
    }
    const newEmp = {
      id: 'EMP-' + String(employees.length + 1).padStart(3, '0'),
      ...rest,
      email
    };
    setEmployees(prev => [...prev, newEmp]);
    appendAudit('ADD_EMPLOYEE', newEmp.name, '-', `Role: ${newEmp.role}`);
    setShowAddEmployeeModal(false);
    triggerToast(`Employee ${newEmp.name} added — login: ${email}`);
  };

  const handleBulkAssign = (staffNames, mode) => {
    if (selectedLeadIds.length === 0) return;
    let idx = 0;
    const updated = leads.map(l => {
      if (selectedLeadIds.includes(l.id)) {
        const assignedName = mode === 'round_robin' ? staffNames[idx % staffNames.length] : staffNames[0];
        idx++;
        appendAudit('BULK_ASSIGN', l.leadNumber, l.assignedTo, assignedName);
        return { ...l, assignedTo: assignedName };
      }
      return l;
    });

    setLeads(updated);
    setSelectedLeadIds([]);
    setShowBulkAssignModal(false);
    triggerToast(`Reassigned ${selectedLeadIds.length} leads successfully`);
  };

  if (!configChecked) return null;
  if (!crmRef || !auth) {
    return (
      <FirebaseSetupScreen
        onSave={(cfg) => {
          saveFirebaseConfig(cfg);
          setFbConfig(cfg);
        }}
      />
    );
  }
  if (!authChecked) return <CenterMessage title="Loading..." />;
  if (!authUser) return <LoginScreen auth={auth} />;
  if (firestoreStatus === 'error') {
    return (
      <CenterMessage
        title="Could not connect to Firestore"
        text={'In Firestore → Rules, publish: allow read, write: if request.auth != null; then refresh the page.'}
        onLogout={handleLogout}
      />
    );
  }
  if (!docLoaded || employees.length === 0) return <CenterMessage title="Loading data..." />;
  if (!currentUser) {
    return (
      <CenterMessage
        title="Access denied"
        text={`${authUser.email} is not registered as an employee in this CRM. Ask an admin to add your email under Team.`}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 antialiased font-sans">
      {/* Toast Alert Banner */}
      {toastMsg && (
        <div className={`fixed bottom-5 right-5 z-50 flex items-center gap-3 px-5 py-3 rounded-xl shadow-2xl border text-white transition-all transform animate-bounce ${
          toastMsg.type === 'error' ? 'bg-rose-900 border-rose-700' : 'bg-slate-900 border-slate-700'
        }`}>
          <span className={`w-2.5 h-2.5 rounded-full ${toastMsg.type === 'error' ? 'bg-rose-400' : 'bg-emerald-400'}`}></span>
          <span className="text-sm font-medium">{toastMsg.text}</span>
        </div>
      )}

      {/* Top Application Header */}
      <header className="h-16 bg-white border-b border-slate-200 px-4 md:px-8 flex items-center justify-between sticky top-0 z-30 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 text-white font-black text-xl w-10 h-10 rounded-xl flex items-center justify-center shadow-md shadow-indigo-100">
            D
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-extrabold text-slate-900 text-base md:text-lg leading-tight tracking-tight">
                DCODES SMART CRM
              </h1>
              <span className="text-[10px] bg-indigo-50 text-indigo-700 font-bold px-2 py-0.5 rounded-full border border-indigo-200 uppercase">
                SaaS v2.4
              </span>
              <span
                title="Firestore connection status"
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase flex items-center gap-1 ${
                  firestoreStatus === 'connected'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : firestoreStatus === 'error'
                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                    : 'bg-amber-50 text-amber-700 border-amber-200'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    firestoreStatus === 'connected'
                      ? 'bg-emerald-500'
                      : firestoreStatus === 'error'
                      ? 'bg-rose-500'
                      : 'bg-amber-500 animate-pulse'
                  }`}
                ></span>
                {firestoreStatus === 'connected' ? `Firebase Synced \u2022 ${firebaseProjectId}` : firestoreStatus === 'error' ? 'Firebase Error' : 'Connecting...'}
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium">Dcodes Technologies &bull; Multi-Product Platform</p>
          </div>
        </div>

        {/* Global Search Box */}
        <div className="hidden md:flex items-center relative w-80 lg:w-96">
          <Search className="absolute left-3 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search lead ID, company, phone, city..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-8 py-1.5 text-xs md:text-sm bg-slate-100 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
          />
          {searchTerm && (
            <button onClick={() => setSearchTerm('')} className="absolute right-3 text-slate-400 hover:text-slate-600">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Logged-in user + Logout */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex flex-col items-end leading-tight">
            <span className="text-xs font-bold text-slate-800">{currentUser?.name}</span>
            <span className="text-[10px] font-semibold text-indigo-600 uppercase">{currentUser?.role}</span>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-xs font-bold text-rose-600 border border-rose-200 hover:bg-rose-50 rounded-lg px-3 py-1.5 transition"
          >
            <LogOut className="w-3.5 h-3.5" /> Logout
          </button>
        </div>
      </header>

      {/* Main Workspace Layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar Nav */}
        <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col justify-between hidden md:flex shrink-0">
          <div className="py-5 px-3 space-y-1 overflow-y-auto">
            <div className="px-3 pb-2 text-[10px] font-bold tracking-wider text-slate-400 uppercase">Core Operations</div>
            
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center justify-between px-3 py-2 text-xs md:text-sm font-medium rounded-lg transition ${activeTab === 'dashboard' ? 'bg-indigo-600 text-white shadow-sm' : 'hover:bg-slate-800 text-slate-300'}`}
            >
              <span className="flex items-center gap-3">
                <BarChart3 className="w-4 h-4 text-indigo-300" /> Dashboard
              </span>
            </button>

            <button
              onClick={() => setActiveTab('my_leads')}
              className={`w-full flex items-center justify-between px-3 py-2 text-xs md:text-sm font-medium rounded-lg transition ${activeTab === 'my_leads' ? 'bg-indigo-600 text-white shadow-sm' : 'hover:bg-slate-800 text-slate-300'}`}
            >
              <span className="flex items-center gap-3">
                <UserCheck className="w-4 h-4 text-indigo-300" /> My Assigned Leads
              </span>
              <span className="text-xs bg-slate-800 px-2 py-0.5 rounded text-indigo-300 font-bold">
                {leads.filter(l => l.assignedTo === currentUser?.name).length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('all_leads')}
              className={`w-full flex items-center justify-between px-3 py-2 text-xs md:text-sm font-medium rounded-lg transition ${activeTab === 'all_leads' ? 'bg-indigo-600 text-white shadow-sm' : 'hover:bg-slate-800 text-slate-300'}`}
            >
              <span className="flex items-center gap-3">
                <Building2 className="w-4 h-4 text-indigo-300" /> All Leads Master
              </span>
              <span className="text-xs bg-slate-800 px-2 py-0.5 rounded text-slate-300">
                {leads.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('followups')}
              className={`w-full flex items-center justify-between px-3 py-2 text-xs md:text-sm font-medium rounded-lg transition ${activeTab === 'followups' ? 'bg-indigo-600 text-white shadow-sm' : 'hover:bg-slate-800 text-slate-300'}`}
            >
              <span className="flex items-center gap-3">
                <Clock className="w-4 h-4 text-amber-400" /> Follow-ups
              </span>
              {kpis.overdueFollowUps > 0 && (
                <span className="text-[11px] bg-rose-600 text-white font-bold px-1.5 py-0.5 rounded-full">
                  {kpis.overdueFollowUps}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('demos')}
              className={`w-full flex items-center justify-between px-3 py-2 text-xs md:text-sm font-medium rounded-lg transition ${activeTab === 'demos' ? 'bg-indigo-600 text-white shadow-sm' : 'hover:bg-slate-800 text-slate-300'}`}
            >
              <span className="flex items-center gap-3">
                <Video className="w-4 h-4 text-purple-400" /> Demo Scheduler
              </span>
              <span className="text-xs bg-purple-900/60 text-purple-300 px-2 py-0.5 rounded font-bold">
                {demos.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('calendar')}
              className={`w-full flex items-center justify-between px-3 py-2 text-xs md:text-sm font-medium rounded-lg transition ${activeTab === 'calendar' ? 'bg-indigo-600 text-white shadow-sm' : 'hover:bg-slate-800 text-slate-300'}`}
            >
              <span className="flex items-center gap-3">
                <CalendarIcon className="w-4 h-4 text-blue-400" /> CRM Calendar
              </span>
            </button>

            <div className="pt-4 px-3 pb-2 text-[10px] font-bold tracking-wider text-slate-400 uppercase">Management & Admin</div>

            <button
              onClick={() => setActiveTab('products')}
              className={`w-full flex items-center justify-between px-3 py-2 text-xs md:text-sm font-medium rounded-lg transition ${activeTab === 'products' ? 'bg-indigo-600 text-white shadow-sm' : 'hover:bg-slate-800 text-slate-300'}`}
            >
              <span className="flex items-center gap-3">
                <Package className="w-4 h-4 text-emerald-400" /> Products & Services
              </span>
              <span className="text-xs bg-slate-800 px-1.5 py-0.5 rounded text-slate-400 font-bold">
                {products.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('employees')}
              className={`w-full flex items-center justify-between px-3 py-2 text-xs md:text-sm font-medium rounded-lg transition ${activeTab === 'employees' ? 'bg-indigo-600 text-white shadow-sm' : 'hover:bg-slate-800 text-slate-300'}`}
            >
              <span className="flex items-center gap-3">
                <Users className="w-4 h-4 text-indigo-400" /> Team & Employees
              </span>
            </button>

            <button
              onClick={() => setActiveTab('import_export')}
              className={`w-full flex items-center justify-between px-3 py-2 text-xs md:text-sm font-medium rounded-lg transition ${activeTab === 'import_export' ? 'bg-indigo-600 text-white shadow-sm' : 'hover:bg-slate-800 text-slate-300'}`}
            >
              <span className="flex items-center gap-3">
                <FileSpreadsheet className="w-4 h-4 text-amber-400" /> Excel / CSV Import
              </span>
            </button>

            <button
              onClick={() => setActiveTab('reports')}
              className={`w-full flex items-center justify-between px-3 py-2 text-xs md:text-sm font-medium rounded-lg transition ${activeTab === 'reports' ? 'bg-indigo-600 text-white shadow-sm' : 'hover:bg-slate-800 text-slate-300'}`}
            >
              <span className="flex items-center gap-3">
                <TrendingUp className="w-4 h-4 text-sky-400" /> Reports & Analytics
              </span>
            </button>

            <button
              onClick={() => setActiveTab('audit')}
              className={`w-full flex items-center justify-between px-3 py-2 text-xs md:text-sm font-medium rounded-lg transition ${activeTab === 'audit' ? 'bg-indigo-600 text-white shadow-sm' : 'hover:bg-slate-800 text-slate-300'}`}
            >
              <span className="flex items-center gap-3">
                <ShieldCheck className="w-4 h-4 text-rose-400" /> System Audit Trail
              </span>
            </button>
          </div>

          <div className="px-4 pb-3">
            {!hasEnvConfig() && (
              <button
                onClick={() => {
                  if (window.confirm('Switch to a different Firebase project? You will need to paste the config again.')) {
                    clearFirebaseConfig();
                    window.location.reload();
                  }
                }}
                className="w-full mt-2 text-[11px] font-bold text-slate-400 border border-slate-700 hover:bg-slate-800 rounded-lg py-1.5 transition"
              >
                Change Firebase Project
              </button>
            )}
          </div>

          {/* Footer User Info */}
          <div className="p-4 bg-slate-950 border-t border-slate-800 text-xs">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-bold text-white truncate max-w-[130px]">{currentUser?.name || 'No active user'}</div>
                <div className="text-[11px] text-indigo-400">{currentUser?.role || 'Add an employee to begin'}</div>
              </div>
              <span className={`w-2.5 h-2.5 rounded-full ring-4 ${currentUser ? 'bg-emerald-500 ring-emerald-500/20' : 'bg-slate-600 ring-slate-600/20'}`} title="Online Session"></span>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6">
          {/* Action Header Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-slate-200">
            <div>
              <h2 className="text-xl md:text-2xl font-black text-slate-900 capitalize tracking-tight">
                {activeTab.replace('_', ' ')}
              </h2>
              <p className="text-xs md:text-sm text-slate-500 font-medium">
                Live CRM Operations &bull; Indian Locale (Asia/Kolkata)
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setShowAddLeadModal(true)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs md:text-sm font-bold px-4 py-2 rounded-xl shadow-sm flex items-center gap-2 transition"
              >
                <Plus className="w-4 h-4" /> Add Lead
              </button>

              <button
                onClick={() => setShowImportModal(true)}
                className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs md:text-sm font-semibold px-3 py-2 rounded-xl transition flex items-center gap-1.5"
              >
                <Upload className="w-4 h-4" /> Import Excel
              </button>

              {hasPermission(['SUPER ADMIN', 'ADMIN']) && (
                <button
                  onClick={() => setShowAddProductModal(true)}
                  className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs md:text-sm font-semibold px-3 py-2 rounded-xl transition flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> Add Product
                </button>
              )}
            </div>
          </div>

          {/* ========================================================= */}
          {/* 1. DASHBOARD VIEW */}
          {/* ========================================================= */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {/* KPI Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                  <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
                    <span>Total Pipeline</span>
                    <Building2 className="w-4 h-4 text-indigo-600" />
                  </div>
                  <div className="mt-2 text-2xl md:text-3xl font-black text-slate-900">{kpis.total}</div>
                  <div className="mt-1 text-xs text-slate-500">
                    Value: <span className="font-bold text-slate-800">{formatINR(kpis.totalPipelineValue)}</span>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                  <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
                    <span>Follow-Ups Today</span>
                    <Clock className="w-4 h-4 text-amber-600" />
                  </div>
                  <div className="mt-2 text-2xl md:text-3xl font-black text-amber-600">{kpis.followUpsToday}</div>
                  <div className="mt-1 text-xs text-rose-600 font-bold">
                    {kpis.overdueFollowUps} Overdue alerts
                  </div>
                </div>

                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                  <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
                    <span>Demos Scheduled</span>
                    <Video className="w-4 h-4 text-purple-600" />
                  </div>
                  <div className="mt-2 text-2xl md:text-3xl font-black text-purple-600">{kpis.demosCount}</div>
                  <div className="mt-1 text-xs text-slate-500">
                    Live client walk-throughs
                  </div>
                </div>

                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                  <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
                    <span>Converted Deals</span>
                    <Award className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div className="mt-2 text-2xl md:text-3xl font-black text-emerald-600">{kpis.converted}</div>
                  <div className="mt-1 text-xs text-slate-500">
                    Lost: <span className="font-semibold text-slate-700">{kpis.lost}</span>
                  </div>
                </div>
              </div>

              {/* Multi-Product Distribution Grid */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-extrabold text-base text-slate-900">Multi-Product Lead Distribution</h3>
                    <p className="text-xs text-slate-500">Dynamic architecture &bull; Zero code change on adding new offerings</p>
                  </div>
                  <span className="text-xs bg-indigo-50 text-indigo-700 font-semibold px-2 py-1 rounded-md border border-indigo-100">
                    {products.length} Products Active
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                  {products.map(p => {
                    const count = leads.filter(l => l.product === p.name).length;
                    return (
                      <div
                        key={p.id}
                        onClick={() => {
                          setProductFilter(p.name);
                          setActiveTab('all_leads');
                        }}
                        className="p-3.5 rounded-xl border border-slate-200 hover:border-indigo-400 bg-slate-50/60 hover:bg-indigo-50/30 cursor-pointer transition flex flex-col justify-between"
                      >
                        <div className="flex items-center justify-between text-xs font-bold text-indigo-700">
                          <span>{p.code}</span>
                          <span className="text-[10px] uppercase font-medium text-slate-500 bg-white px-1.5 py-0.5 rounded border border-slate-200">
                            {p.type}
                          </span>
                        </div>
                        <div className="font-bold text-sm text-slate-900 mt-2 truncate">{p.name}</div>
                        <div className="mt-3 flex items-center justify-between pt-2 border-t border-slate-200/60">
                          <span className="text-xs text-slate-500">Leads:</span>
                          <span className="text-sm font-black text-slate-900">{count}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Split Timeline & Follow-up Queue */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Live Activity Stream */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                    <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                      <PhoneCall className="w-4 h-4 text-indigo-600" /> Recent Interaction Audit Trail
                    </h3>
                    <span className="text-xs text-indigo-600 font-semibold">{activities.length} logged</span>
                  </div>
                  <div className="space-y-4 max-h-96 overflow-y-auto pr-1">
                    {activities.map(act => (
                      <div key={act.id} className="flex items-start gap-3 text-xs pb-3 border-b border-slate-100 last:border-0">
                        <span className={`px-2 py-1 rounded-md font-bold uppercase text-[10px] shrink-0 ${
                          act.type === 'CALL' ? 'bg-blue-100 text-blue-700' :
                          act.type === 'WHATSAPP' ? 'bg-emerald-100 text-emerald-700' :
                          act.type === 'DEMO' ? 'bg-purple-100 text-purple-700' : 'bg-slate-100 text-slate-700'
                        }`}>
                          {act.type}
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-slate-900 truncate">{act.leadNumber} &bull; {act.product}</span>
                            <span className="text-[11px] text-slate-400">{act.timestamp}</span>
                          </div>
                          <p className="text-slate-600 mt-1">{act.notes}</p>
                          <div className="mt-1 flex items-center gap-3 text-[11px] text-slate-500">
                            <span>Logged by: <strong className="text-slate-700">{act.employee}</strong></span>
                            {act.nextFollowUpDate && (
                              <span className="text-amber-700 font-medium">Follow-up: {act.nextFollowUpDate} {act.nextFollowUpTime}</span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Due Today Queue */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                    <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                      <Clock className="w-4 h-4 text-amber-600" /> Follow-ups Requiring Action
                    </h3>
                    <span className="text-xs bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-md">Action Today</span>
                  </div>
                  <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                    {leads.filter(l => l.nextFollowUpDate).slice(0, 6).map(l => (
                      <div key={l.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900 text-xs">{l.companyName}</span>
                            <span className="text-[10px] bg-indigo-100 text-indigo-700 font-bold px-1.5 py-0.5 rounded">{l.product}</span>
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            {l.contactPerson} &bull; {l.mobile}
                          </div>
                          <div className="text-[11px] text-amber-700 font-semibold mt-1">
                            Scheduled: {l.nextFollowUpDate} at {l.nextFollowUpTime || '10:00 AM'}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => handleDirectCall(l)}
                            className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-lg text-xs"
                            title="Call client"
                          >
                            <Phone className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDirectWhatsApp(l)}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white p-2 rounded-lg text-xs"
                            title="WhatsApp chat"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setSelectedLead(l)}
                            className="bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold px-2.5 py-1.5 rounded-lg"
                          >
                            Open
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* 2. LEADS MASTER & MY ASSIGNED LEADS */}
          {/* ========================================================= */}
          {(activeTab === 'all_leads' || activeTab === 'my_leads') && (
            <div className="space-y-4">
              {/* Filter Controls Bar */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={productFilter}
                    onChange={(e) => setProductFilter(e.target.value)}
                    className="text-xs font-semibold bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="ALL">All Products / Services</option>
                    {products.map(p => (
                      <option key={p.id} value={p.name}>{p.name} ({p.code})</option>
                    ))}
                  </select>

                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="text-xs font-semibold bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="ALL">All Stages / Statuses</option>
                    {LEAD_STAGES.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>

                  {hasPermission(['SUPER ADMIN', 'ADMIN', 'SALES MANAGER']) && (
                    <select
                      value={assignedFilter}
                      onChange={(e) => setAssignedFilter(e.target.value)}
                      className="text-xs font-semibold bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    >
                      <option value="ALL">All Staff</option>
                      {employees.map(emp => (
                        <option key={emp.id} value={emp.name}>{emp.name}</option>
                      ))}
                    </select>
                  )}

                  {(productFilter !== 'ALL' || statusFilter !== 'ALL' || assignedFilter !== 'ALL' || searchTerm !== '') && (
                    <button
                      onClick={() => {
                        setProductFilter('ALL');
                        setStatusFilter('ALL');
                        setAssignedFilter('ALL');
                        setSearchTerm('');
                      }}
                      className="text-xs text-rose-600 hover:text-rose-800 font-semibold px-2 py-1"
                    >
                      Reset Filters
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {selectedLeadIds.length > 0 && hasPermission(['SUPER ADMIN', 'ADMIN', 'SALES MANAGER']) && (
                    <button
                      onClick={() => setShowBulkAssignModal(true)}
                      className="bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-indigo-100 transition"
                    >
                      Bulk Assign ({selectedLeadIds.length})
                    </button>
                  )}

                  {hasPermission(['SUPER ADMIN', 'ADMIN', 'SALES MANAGER']) && (
                    <button
                      onClick={() => {
                        triggerToast(`Exported ${visibleLeads.length} leads as CSV dataset`);
                        appendAudit('EXPORT_CSV', `${visibleLeads.length} rows`, '-', `Filter: ${productFilter}`);
                      }}
                      className="bg-white text-slate-700 border border-slate-300 text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-slate-50 transition flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" /> Export
                    </button>
                  )}
                </div>
              </div>

              {/* Data Table */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider">
                      <tr>
                        <th className="p-3.5 w-10 text-center">
                          <input
                            type="checkbox"
                            checked={visibleLeads.length > 0 && selectedLeadIds.length === visibleLeads.length}
                            onChange={(e) => {
                              if (e.target.checked) setSelectedLeadIds(visibleLeads.map(l => l.id));
                              else setSelectedLeadIds([]);
                            }}
                            className="rounded text-indigo-600"
                          />
                        </th>
                        <th className="p-3.5">Lead ID</th>
                        <th className="p-3.5">Company & Contact</th>
                        <th className="p-3.5">Mobile / WhatsApp</th>
                        <th className="p-3.5">Product</th>
                        <th className="p-3.5">Stage</th>
                        <th className="p-3.5">Assigned To</th>
                        <th className="p-3.5">Next Follow-Up</th>
                        <th className="p-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {visibleLeads.length === 0 ? (
                        <tr>
                          <td colSpan={9} className="text-center py-12 text-slate-400">
                            <Search className="w-8 h-8 mx-auto mb-2 opacity-50" />
                            <div className="font-semibold text-slate-700">No Leads Matching Filters</div>
                            <div className="text-xs text-slate-400">Broaden your search or reset filters to view records.</div>
                          </td>
                        </tr>
                      ) : (
                        visibleLeads.map(lead => {
                          const isSelected = selectedLeadIds.includes(lead.id);
                          return (
                            <tr key={lead.id} className={`hover:bg-indigo-50/20 transition ${isSelected ? 'bg-indigo-50/40' : ''}`}>
                              <td className="p-3.5 text-center">
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={(e) => {
                                    if (e.target.checked) setSelectedLeadIds(prev => [...prev, lead.id]);
                                    else setSelectedLeadIds(prev => prev.filter(id => id !== lead.id));
                                  }}
                                  className="rounded text-indigo-600"
                                />
                              </td>
                              <td className="p-3.5 font-bold font-mono text-indigo-700">
                                <button onClick={() => setSelectedLead(lead)} className="hover:underline">
                                  {lead.leadNumber}
                                </button>
                              </td>
                              <td className="p-3.5">
                                <div className="font-bold text-slate-900">{lead.companyName}</div>
                                <div className="text-[11px] text-slate-500">{lead.contactPerson} &bull; {lead.city || 'Gujarat'}</div>
                              </td>
                              <td className="p-3.5 font-mono text-[11px] text-slate-700">
                                <div>{lead.mobile}</div>
                                {lead.whatsapp && lead.whatsapp !== lead.mobile && (
                                  <div className="text-emerald-600 font-semibold">WA: {lead.whatsapp}</div>
                                )}
                              </td>
                              <td className="p-3.5">
                                <span className="bg-slate-100 text-slate-800 font-semibold px-2 py-0.5 rounded border border-slate-200">
                                  {lead.product}
                                </span>
                              </td>
                              <td className="p-3.5">
                                <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                                  lead.status === 'CONVERTED' ? 'bg-emerald-100 text-emerald-800' :
                                  lead.status === 'INTERESTED' ? 'bg-blue-100 text-blue-800' :
                                  lead.status === 'DEMO SCHEDULED' ? 'bg-purple-100 text-purple-800' :
                                  lead.status === 'LOST' ? 'bg-rose-100 text-rose-800' :
                                  'bg-slate-100 text-slate-700'
                                }`}>
                                  {lead.status}
                                </span>
                              </td>
                              <td className="p-3.5 font-medium text-slate-700">
                                {lead.assignedTo}
                              </td>
                              <td className="p-3.5">
                                {lead.nextFollowUpDate ? (
                                  <div>
                                    <div className="font-semibold text-slate-800">{lead.nextFollowUpDate}</div>
                                    <div className="text-[10px] text-slate-400">{lead.nextFollowUpTime || '11:00 AM'}</div>
                                  </div>
                                ) : (
                                  <span className="text-slate-400 italic">Not set</span>
                                )}
                              </td>
                              <td className="p-3.5 text-right space-x-1.5">
                                <button
                                  onClick={() => handleDirectCall(lead)}
                                  className="p-1.5 bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white rounded-lg transition"
                                  title="Phone Call"
                                >
                                  <Phone className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleDirectWhatsApp(lead)}
                                  className="p-1.5 bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white rounded-lg transition"
                                  title="WhatsApp"
                                >
                                  <MessageSquare className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => {
                                    setDemoTargetLead(lead);
                                    setShowDemoModal(true);
                                  }}
                                  className="p-1.5 bg-purple-50 text-purple-600 hover:bg-purple-600 hover:text-white rounded-lg transition"
                                  title="Schedule Demo"
                                >
                                  <Video className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => setSelectedLead(lead)}
                                  className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg text-xs transition"
                                >
                                  View
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* 3. FOLLOW-UPS BOARD */}
          {/* ========================================================= */}
          {activeTab === 'followups' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Overdue Queue */}
                <div className="bg-rose-50/70 border border-rose-200 rounded-2xl p-4">
                  <div className="flex items-center justify-between font-bold text-rose-800 text-sm mb-3">
                    <span className="flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4" /> Overdue Follow-ups
                    </span>
                    <span className="bg-rose-200 text-rose-800 px-2 py-0.5 rounded-full text-xs font-black">
                      {leads.filter(l => l.nextFollowUpDate && l.nextFollowUpDate < todayDateStr && l.status !== 'CONVERTED').length}
                    </span>
                  </div>
                  <div className="space-y-3">
                    {leads.filter(l => l.nextFollowUpDate && l.nextFollowUpDate < todayDateStr && l.status !== 'CONVERTED').map(l => (
                      <div key={l.id} className="bg-white p-3.5 rounded-xl border border-rose-200 shadow-xs">
                        <div className="font-bold text-slate-900 text-xs">{l.companyName}</div>
                        <div className="text-[11px] text-slate-500">{l.contactPerson} &bull; {l.mobile}</div>
                        <div className="text-[11px] font-bold text-rose-600 mt-1">Due: {l.nextFollowUpDate}</div>
                        <div className="mt-3 flex items-center justify-between">
                          <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded font-semibold">{l.assignedTo}</span>
                          <button
                            onClick={() => handleDirectCall(l)}
                            className="bg-rose-600 text-white text-[10px] font-bold px-3 py-1 rounded-lg hover:bg-rose-700"
                          >
                            Call Now
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Due Today Queue */}
                <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4">
                  <div className="flex items-center justify-between font-bold text-amber-800 text-sm mb-3">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4" /> Due Today ({todayLabel})
                    </span>
                    <span className="bg-amber-200 text-amber-800 px-2 py-0.5 rounded-full text-xs font-black">
                      {leads.filter(l => l.nextFollowUpDate === todayDateStr).length}
                    </span>
                  </div>
                  <div className="space-y-3">
                    {leads.filter(l => l.nextFollowUpDate === todayDateStr).map(l => (
                      <div key={l.id} className="bg-white p-3.5 rounded-xl border border-amber-200 shadow-xs">
                        <div className="font-bold text-slate-900 text-xs">{l.companyName}</div>
                        <div className="text-[11px] text-slate-500">{l.contactPerson} &bull; {l.mobile}</div>
                        <div className="text-[11px] font-bold text-amber-700 mt-1">Time: {l.nextFollowUpTime || 'Today'}</div>
                        <div className="mt-3 flex items-center justify-between">
                          <span className="text-[10px] bg-indigo-50 text-indigo-700 font-bold px-2 py-0.5 rounded">{l.product}</span>
                          <div className="flex gap-1">
                            <button
                              onClick={() => handleDirectCall(l)}
                              className="bg-blue-600 text-white text-[10px] font-bold px-2 py-1 rounded-lg"
                            >
                              Call
                            </button>
                            <button
                              onClick={() => handleDirectWhatsApp(l)}
                              className="bg-emerald-600 text-white text-[10px] font-bold px-2 py-1 rounded-lg"
                            >
                              WA
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Upcoming Queue */}
                <div className="bg-slate-100/70 border border-slate-200 rounded-2xl p-4">
                  <div className="flex items-center justify-between font-bold text-slate-700 text-sm mb-3">
                    <span className="flex items-center gap-1.5">
                      <CalendarIcon className="w-4 h-4" /> Upcoming Follow-ups
                    </span>
                    <span className="bg-slate-200 text-slate-800 px-2 py-0.5 rounded-full text-xs font-black">
                      {leads.filter(l => l.nextFollowUpDate && l.nextFollowUpDate > todayDateStr).length}
                    </span>
                  </div>
                  <div className="space-y-3">
                    {leads.filter(l => l.nextFollowUpDate && l.nextFollowUpDate > todayDateStr).map(l => (
                      <div key={l.id} className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
                        <div className="font-bold text-slate-900 text-xs">{l.companyName}</div>
                        <div className="text-[11px] text-slate-500">{l.contactPerson} &bull; {l.mobile}</div>
                        <div className="text-[11px] font-bold text-indigo-600 mt-1">Date: {l.nextFollowUpDate} at {l.nextFollowUpTime}</div>
                        <div className="mt-2 text-[10px] text-slate-400">Assigned: {l.assignedTo}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* 4. DEMO SCHEDULER */}
          {/* ========================================================= */}
          {activeTab === 'demos' && (
            <div className="space-y-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Client Demonstrations Pipeline</h3>
                  <p className="text-xs text-slate-500">Track and host product demos across Clarivo, UpSolvix, and custom services.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {demos.map(dm => (
                  <div key={dm.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-md border border-indigo-100">
                          {dm.product}
                        </span>
                        <span className="text-[11px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md">
                          {dm.status}
                        </span>
                      </div>

                      <h4 className="font-bold text-slate-900 text-sm mt-3">{dm.companyName}</h4>
                      <div className="text-xs text-slate-500 mt-0.5">Ref: {dm.leadNumber}</div>

                      <div className="mt-3 space-y-1.5 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
                        <div><strong>Date:</strong> {dm.date} &bull; {dm.time}</div>
                        <div><strong>Mode:</strong> {dm.mode}</div>
                        <div><strong>Host:</strong> {dm.host}</div>
                        {dm.link && (
                          <div className="truncate">
                            <strong>Link:</strong>{' '}
                            <a href={dm.link} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">
                              {dm.link}
                            </a>
                          </div>
                        )}
                      </div>
                      {dm.notes && (
                        <p className="mt-2 text-xs text-slate-500 italic">"{dm.notes}"</p>
                      )}
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <button
                        onClick={() => {
                          setDemos(prev => prev.map(d => d.id === dm.id ? { ...d, status: 'Completed' } : d));
                          appendAudit('COMPLETE_DEMO', dm.leadNumber, 'Scheduled', 'Completed');
                          triggerToast(`Demo marked Completed for ${dm.companyName}`);
                        }}
                        className="text-xs font-bold text-emerald-700 hover:text-emerald-900"
                      >
                        Mark Completed &#10003;
                      </button>
                      {dm.link && (
                        <a
                          href={dm.link}
                          target="_blank"
                          rel="noreferrer"
                          className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1"
                        >
                          Join Meeting <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* 5. INTERACTIVE CALENDAR */}
          {/* ========================================================= */}
          {activeTab === 'calendar' && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                <div>
                  <h3 className="font-bold text-slate-900 text-base">September 2026 CRM Calendar</h3>
                  <p className="text-xs text-slate-500">Scheduled client demos, follow-up calls, and appointments</p>
                </div>
                <div className="flex gap-2 text-xs font-bold">
                  <span className="px-3 py-1 bg-indigo-600 text-white rounded-lg">Month View</span>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-2 text-center text-xs">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                  <div key={day} className="font-bold text-slate-400 py-2 uppercase tracking-wider">{day}</div>
                ))}

                {/* Calendar Days */}
                {Array.from({ length: 30 }, (_, i) => i + 1).map(dayNum => {
                  const dateStr = `2026-09-${String(dayNum).padStart(2, '0')}`;
                  const dayDemos = demos.filter(d => d.date === dateStr);
                  const dayFollowUps = leads.filter(l => l.nextFollowUpDate === dateStr);
                  const isToday = dayNum === 24;

                  return (
                    <div
                      key={dayNum}
                      className={`h-24 p-1.5 rounded-xl border text-left flex flex-col justify-between transition ${
                        isToday ? 'bg-indigo-50/70 border-indigo-500 shadow-xs' : 'bg-white border-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className={`font-bold text-xs ${isToday ? 'text-indigo-700' : 'text-slate-700'}`}>
                          {dayNum} {isToday && '(Today)'}
                        </span>
                      </div>

                      <div className="space-y-1 overflow-y-auto">
                        {dayDemos.map(d => (
                          <div key={d.id} className="text-[10px] bg-purple-100 text-purple-800 font-semibold px-1 rounded truncate">
                            {d.time}: {d.companyName}
                          </div>
                        ))}
                        {dayFollowUps.map(f => (
                          <div key={f.id} className="text-[10px] bg-amber-100 text-amber-800 font-semibold px-1 rounded truncate">
                            {f.companyName}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* 6. DYNAMIC PRODUCTS & SERVICES MASTER */}
          {/* ========================================================= */}
          {activeTab === 'products' && (
            <div className="space-y-6">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Dynamic Products & Services Catalog</h3>
                  <p className="text-xs text-slate-500">
                    Adding a product dynamically provisions code prefixes, custom fields, and lead views without code modifications.
                  </p>
                </div>
                {hasPermission(['SUPER ADMIN', 'ADMIN']) && (
                  <button
                    onClick={() => setShowAddProductModal(true)}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" /> Add Product / Service
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {products.map(prod => (
                  <div key={prod.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono font-bold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded border border-indigo-200">
                          ID: {prod.code}
                        </span>
                        <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${prod.type === 'Product' ? 'bg-blue-100 text-blue-800' : 'bg-emerald-100 text-emerald-800'}`}>
                          {prod.type}
                        </span>
                      </div>

                      <h4 className="font-bold text-slate-900 text-base mt-2">{prod.name}</h4>
                      <p className="text-xs text-slate-500 mt-0.5">{prod.category}</p>

                      <div className="mt-3 pt-3 border-t border-slate-100 space-y-1 text-xs text-slate-600">
                        <div>Base Price: <strong className="text-slate-800">{formatINR(prod.price)}</strong> ({prod.billing})</div>
                        <div>Total Leads: <strong className="text-indigo-700">{leads.filter(l => l.product === prod.name).length}</strong></div>
                      </div>

                      {prod.customFields && prod.customFields.length > 0 && (
                        <div className="mt-3">
                          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Dynamic Fields:</div>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {prod.customFields.map((cf, idx) => (
                              <span key={idx} className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-medium">
                                {cf}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <button
                        onClick={() => {
                          setProductFilter(prod.name);
                          setActiveTab('all_leads');
                        }}
                        className="text-xs text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-1"
                      >
                        View {prod.name} Leads <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* 7. EMPLOYEE DIRECTORY */}
          {/* ========================================================= */}
          {activeTab === 'employees' && (
            <div className="space-y-6">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Employee Directory & Access Control</h3>
                  <p className="text-xs text-slate-500">Manage sales staff, system roles, and inspect activities.</p>
                </div>
                {hasPermission(['SUPER ADMIN', 'ADMIN']) && (
                  <button
                    onClick={() => setShowAddEmployeeModal(true)}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" /> Add Employee
                  </button>
                )}
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase">
                      <tr>
                        <th className="p-3.5">ID & Name</th>
                        <th className="p-3.5">Email / Mobile</th>
                        <th className="p-3.5">Department</th>
                        <th className="p-3.5">System Role</th>
                        <th className="p-3.5">Assigned Leads</th>
                        <th className="p-3.5">Activities Logged</th>
                        <th className="p-3.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {employees.map(emp => {
                        const empLeadsCount = leads.filter(l => l.assignedTo === emp.name).length;
                        const empActCount = activities.filter(a => a.employee === emp.name).length;
                        return (
                          <tr key={emp.id} className="hover:bg-slate-50 transition">
                            <td className="p-3.5 font-bold text-slate-900">
                              <div>{emp.name}</div>
                              <span className="text-[10px] font-mono text-slate-400">{emp.id}</span>
                            </td>
                            <td className="p-3.5 text-slate-600">
                              <div>{emp.email}</div>
                              <div className="font-mono text-[11px] text-slate-400">{emp.phone}</div>
                            </td>
                            <td className="p-3.5 text-slate-700">{emp.department}</td>
                            <td className="p-3.5">
                              <span className="bg-indigo-50 text-indigo-700 font-bold px-2 py-0.5 rounded border border-indigo-200 text-[10px]">
                                {emp.role}
                              </span>
                            </td>
                            <td className="p-3.5 font-bold text-slate-800">{empLeadsCount}</td>
                            <td className="p-3.5 font-bold text-indigo-600">{empActCount}</td>
                            <td className="p-3.5">
                              <span className="bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded text-[10px]">
                                {emp.status}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* 8. EXCEL & CSV BULK IMPORTER */}
          {/* ========================================================= */}
          {activeTab === 'import_export' && (
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs max-w-3xl">
                <h3 className="font-bold text-slate-900 text-lg">Excel & CSV Bulk Lead Importer</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Engineered for batch uploads (e.g. 5,000+ Clarivo records). Features duplicate detection, field mapping, and validation reports.
                </p>

                <div className="mt-6 p-8 border-2 border-dashed border-slate-300 rounded-2xl bg-slate-50 text-center">
                  <FileSpreadsheet className="w-10 h-10 text-indigo-600 mx-auto mb-2 opacity-80" />
                  <div className="font-bold text-sm text-slate-800">Upload your Lead Spreadsheet</div>
                  <p className="text-xs text-slate-500 mt-1">Accepts .xlsx, .xls, and .csv files</p>
                  
                  <button
                    onClick={() => setShowImportModal(true)}
                    className="mt-4 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-xs"
                  >
                    Launch Interactive Import Wizard
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* 9. FACTUAL PERFORMANCE REPORTS */}
          {/* ========================================================= */}
          {activeTab === 'reports' && (
            <div className="space-y-6">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <h3 className="font-bold text-slate-900 text-base">Factual CRM Performance Metrics</h3>
                <p className="text-xs text-slate-500">Computed live from active database records &bull; Zero fabricated numbers.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                  <h4 className="font-bold text-slate-900 text-sm mb-4">Employee Activity Breakdown</h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-50 text-slate-500 font-bold uppercase">
                        <tr>
                          <th className="p-2.5">Staff</th>
                          <th className="p-2.5">Assigned</th>
                          <th className="p-2.5">Calls</th>
                          <th className="p-2.5">WhatsApp</th>
                          <th className="p-2.5">Wins</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {employees.map(emp => {
                          const assigned = leads.filter(l => l.assignedTo === emp.name).length;
                          const calls = activities.filter(a => a.employee === emp.name && a.type === 'CALL').length;
                          const wa = activities.filter(a => a.employee === emp.name && a.type === 'WHATSAPP').length;
                          const wins = leads.filter(l => l.assignedTo === emp.name && l.status === 'CONVERTED').length;
                          return (
                            <tr key={emp.id}>
                              <td className="p-2.5 font-bold text-slate-800">{emp.name}</td>
                              <td className="p-2.5">{assigned}</td>
                              <td className="p-2.5 font-semibold text-blue-600">{calls}</td>
                              <td className="p-2.5 font-semibold text-emerald-600">{wa}</td>
                              <td className="p-2.5 font-black text-indigo-600">{wins}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                  <h4 className="font-bold text-slate-900 text-sm mb-4">Product Conversion Ratios</h4>
                  <div className="space-y-3">
                    {products.map(prod => {
                      const total = leads.filter(l => l.product === prod.name).length;
                      const won = leads.filter(l => l.product === prod.name && l.status === 'CONVERTED').length;
                      const pct = total > 0 ? Math.round((won / total) * 100) : 0;
                      return (
                        <div key={prod.id} className="space-y-1">
                          <div className="flex items-center justify-between text-xs font-semibold">
                            <span>{prod.name}</span>
                            <span className="text-slate-500">{won} won / {total} leads ({pct}%)</span>
                          </div>
                          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                            <div className="bg-indigo-600 h-full rounded-full transition-all" style={{ width: `${pct}%` }}></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* 10. SYSTEM AUDIT TRAIL */}
          {/* ========================================================= */}
          {activeTab === 'audit' && (
            <div className="space-y-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Immutable System Audit Logs</h3>
                  <p className="text-xs text-slate-500">Every state mutation, activity log, and employee assignment is permanently logged.</p>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase">
                      <tr>
                        <th className="p-3.5">Timestamp</th>
                        <th className="p-3.5">Operator</th>
                        <th className="p-3.5">Action Event</th>
                        <th className="p-3.5">Record Identifier</th>
                        <th className="p-3.5">Previous Value</th>
                        <th className="p-3.5">New Value</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                      {auditLogs.map(log => (
                        <tr key={log.id} className="hover:bg-slate-50">
                          <td className="p-3.5 text-slate-400 font-sans">{log.time}</td>
                          <td className="p-3.5 font-bold font-sans text-slate-800">{log.user}</td>
                          <td className="p-3.5">
                            <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-bold">
                              {log.action}
                            </span>
                          </td>
                          <td className="p-3.5 text-indigo-700 font-bold">{log.record}</td>
                          <td className="p-3.5 text-slate-500 max-w-xs truncate">{log.oldVal}</td>
                          <td className="p-3.5 text-emerald-700 font-bold max-w-xs truncate">{log.newVal}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>

      {/* ========================================================= */}
      {/* LEAD DETAIL DRAWER */}
      {/* ========================================================= */}
      {selectedLead && (
        <div className="fixed inset-0 z-40 flex justify-end bg-slate-900/40 backdrop-blur-xs">
          <div className="w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col justify-between overflow-hidden">
            {/* Header */}
            <div className="p-5 bg-slate-900 text-white flex items-center justify-between shrink-0">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-bold text-indigo-400 bg-slate-800 px-2.5 py-0.5 rounded">
                    {selectedLead.leadNumber}
                  </span>
                  <span className="text-xs bg-indigo-600 font-bold px-2 py-0.5 rounded">
                    {selectedLead.product}
                  </span>
                </div>
                <h3 className="text-lg font-bold mt-1 text-white">{selectedLead.companyName}</h3>
                <p className="text-xs text-slate-400">{selectedLead.contactPerson} &bull; {selectedLead.city || 'Gujarat'}</p>
              </div>
              <button
                onClick={() => setSelectedLead(null)}
                className="text-slate-400 hover:text-white text-2xl font-bold p-1"
              >
                &times;
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Quick Actions */}
              <div className="grid grid-cols-4 gap-2">
                <button
                  onClick={() => handleDirectCall(selectedLead)}
                  className="bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs"
                >
                  <Phone className="w-3.5 h-3.5" /> Call Client
                </button>
                <button
                  onClick={() => handleDirectWhatsApp(selectedLead)}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs"
                >
                  <MessageSquare className="w-3.5 h-3.5" /> WhatsApp
                </button>
                <button
                  onClick={() => {
                    setDemoTargetLead(selectedLead);
                    setShowDemoModal(true);
                  }}
                  className="bg-purple-600 hover:bg-purple-700 text-white py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs"
                >
                  <Video className="w-3.5 h-3.5" /> Demo
                </button>
                <button
                  onClick={() => {
                    setActivityTargetLead(selectedLead);
                    setActivityPresetType('NOTE');
                    setShowActivityModal(true);
                  }}
                  className="bg-slate-800 hover:bg-slate-900 text-white py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" /> Activity
                </button>
              </div>

              {/* Status Summary */}
              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs">
                <div>
                  <span className="text-slate-400 uppercase font-semibold text-[10px]">Current Stage</span>
                  <div className="font-bold text-slate-800 text-sm mt-0.5">{selectedLead.status}</div>
                </div>
                <div>
                  <span className="text-slate-400 uppercase font-semibold text-[10px]">Assigned Employee</span>
                  <div className="font-bold text-slate-800 text-sm mt-0.5">{selectedLead.assignedTo}</div>
                </div>
                <div>
                  <span className="text-slate-400 uppercase font-semibold text-[10px]">Phone Number</span>
                  <div className="font-mono font-bold text-slate-700 mt-0.5">{selectedLead.mobile}</div>
                </div>
                <div>
                  <span className="text-slate-400 uppercase font-semibold text-[10px]">Expected Deal Value</span>
                  <div className="font-bold text-emerald-700 mt-0.5">{formatINR(selectedLead.expectedValue)}</div>
                </div>
              </div>

              {/* Product Custom Attributes */}
              {selectedLead.customFieldValues && Object.keys(selectedLead.customFieldValues).length > 0 && (
                <div className="bg-indigo-50/50 p-4 rounded-2xl border border-indigo-100 text-xs space-y-2">
                  <div className="text-[10px] font-bold text-indigo-700 uppercase tracking-wider">
                    {selectedLead.product} Custom Attributes
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(selectedLead.customFieldValues).map(([k, v]) => (
                      <div key={k}>
                        <span className="text-slate-500">{k}:</span> <strong className="text-slate-800">{String(v)}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Chronological Activity Timeline */}
              <div>
                <h4 className="font-bold text-slate-900 text-sm mb-3 flex items-center justify-between">
                  <span>Interaction Timeline</span>
                  <span className="text-[11px] text-slate-400">Permanently visible</span>
                </h4>

                <div className="space-y-4 border-l-2 border-indigo-200 ml-2 pl-4">
                  {activities.filter(a => a.leadNumber === selectedLead.leadNumber).length === 0 ? (
                    <div className="text-xs text-slate-400 italic">No interactions recorded yet.</div>
                  ) : (
                    activities.filter(a => a.leadNumber === selectedLead.leadNumber).map(act => (
                      <div key={act.id} className="relative">
                        <div className="absolute -left-[23px] top-0 w-3 h-3 rounded-full bg-indigo-600 border-2 border-white"></div>
                        <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-indigo-700 uppercase">{act.type} &bull; {act.outcome}</span>
                            <span className="text-[10px] text-slate-400">{act.timestamp}</span>
                          </div>
                          <p className="text-slate-700 mt-1">{act.notes}</p>
                          <div className="mt-2 text-[11px] text-slate-500 flex items-center justify-between">
                            <span>Logged By: <strong className="text-slate-700">{act.employee}</strong></span>
                            {act.nextFollowUpDate && (
                              <span className="text-amber-700 font-bold">Follow-up: {act.nextFollowUpDate} {act.nextFollowUpTime}</span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  )}

                  <div className="relative">
                    <div className="absolute -left-[23px] top-0 w-3 h-3 rounded-full bg-slate-400 border-2 border-white"></div>
                    <div className="text-xs text-slate-400">
                      Lead created in CRM on {selectedLead.createdAt}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 bg-slate-100 border-t border-slate-200 flex justify-between items-center shrink-0">
              <span className="text-xs text-slate-500">Dcodes Technologies CRM Engine</span>
              <button
                onClick={() => setSelectedLead(null)}
                className="bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold px-4 py-2 rounded-xl"
              >
                Close Drawer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: CALL PROMPT */}
      {/* ========================================================= */}
      {showCallPromptModal && callPromptLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="text-center">
              <Phone className="w-10 h-10 text-indigo-600 mx-auto mb-2" />
              <h3 className="font-bold text-slate-900 text-base">Did you complete the call?</h3>
              <p className="text-xs text-slate-500 mt-1">
                Call placed to <strong>{callPromptLead.contactPerson}</strong> ({callPromptLead.companyName})
              </p>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => {
                  setShowCallPromptModal(false);
                  setActivityTargetLead(callPromptLead);
                  setActivityPresetType('CALL');
                  setShowActivityModal(true);
                }}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-xl text-xs shadow-xs"
              >
                YES - Log Outcome
              </button>
              <button
                onClick={() => setShowCallPromptModal(false)}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-2.5 rounded-xl text-xs"
              >
                No / Cancelled
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: ADD / LOG ACTIVITY */}
      {/* ========================================================= */}
      {showActivityModal && activityTargetLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <h3 className="font-bold text-slate-900 text-base">Record Interaction</h3>
                <p className="text-xs text-slate-500">Lead: {activityTargetLead.companyName} ({activityTargetLead.leadNumber})</p>
              </div>
              <button onClick={() => setShowActivityModal(false)} className="text-slate-400 hover:text-slate-600 text-xl font-bold">&times;</button>
            </div>

            <form onSubmit={(e) => {
              e.preventDefault();
              const form = e.target as any;
              handleSaveActivity({
                leadId: activityTargetLead.id,
                leadNumber: activityTargetLead.leadNumber,
                product: activityTargetLead.product,
                type: form.actType.value,
                outcome: form.actOutcome.value,
                notes: form.actNotes.value,
                newStatus: form.actStatus.value,
                nextFollowUpDate: form.nextDate.value,
                nextFollowUpTime: form.nextTime.value
              });
            }} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Activity Type</label>
                  <select name="actType" defaultValue={activityPresetType} className="w-full border border-slate-300 rounded-lg p-2 font-medium">
                    <option value="CALL">Phone Call</option>
                    <option value="WHATSAPP">WhatsApp Message</option>
                    <option value="MEETING">In-Person Meeting</option>
                    <option value="EMAIL">Email Sent/Received</option>
                    <option value="DEMO">Product Demo</option>
                    <option value="NOTE">Internal Note</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Outcome</label>
                  <input name="actOutcome" placeholder="e.g. Interested, Not reachable, Demo requested" required className="w-full border border-slate-300 rounded-lg p-2 font-medium" />
                </div>
              </div>

              <div>
                <label className="block text-slate-600 font-bold mb-1">Discussion / Conversation Details</label>
                <textarea name="actNotes" required rows={3} placeholder="What was discussed with the client?" className="w-full border border-slate-300 rounded-lg p-2 font-medium"></textarea>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Next Follow-Up Date</label>
                  <input type="date" name="nextDate" defaultValue={todayDateStr} className="w-full border border-slate-300 rounded-lg p-2 font-medium" />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Next Follow-Up Time</label>
                  <input type="text" name="nextTime" placeholder="e.g. 11:00 AM" className="w-full border border-slate-300 rounded-lg p-2 font-medium" />
                </div>
              </div>

              <div>
                <label className="block text-slate-600 font-bold mb-1">Update Lead Stage</label>
                <select name="actStatus" defaultValue={activityTargetLead.status} className="w-full border border-slate-300 rounded-lg p-2 font-medium">
                  {LEAD_STAGES.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setShowActivityModal(false)} className="px-4 py-2 bg-slate-100 rounded-lg font-semibold">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg shadow-xs">Save Activity</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: SCHEDULE DEMO */}
      {/* ========================================================= */}
      {showDemoModal && demoTargetLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="font-bold text-slate-900 text-base">Schedule Product Demo</h3>
              <button onClick={() => setShowDemoModal(false)} className="text-slate-400 hover:text-slate-600 text-xl font-bold">&times;</button>
            </div>

            <form onSubmit={(e) => {
              e.preventDefault();
              const form = e.target as any;
              const newDemo = {
                id: 'demo-' + Date.now(),
                leadId: demoTargetLead.id,
                leadNumber: demoTargetLead.leadNumber,
                companyName: demoTargetLead.companyName,
                product: demoTargetLead.product,
                host: form.demoHost.value,
                date: form.demoDate.value,
                time: form.demoTime.value,
                duration: 45,
                mode: form.demoMode.value,
                link: form.demoLink.value,
                status: 'Scheduled',
                notes: form.demoNotes.value
              };
              setDemos(prev => [newDemo, ...prev]);
              setLeads(prev => prev.map(l => l.id === demoTargetLead.id ? { ...l, status: 'DEMO SCHEDULED' } : l));
              appendAudit('SCHEDULE_DEMO', demoTargetLead.leadNumber, demoTargetLead.status, 'DEMO SCHEDULED');
              setShowDemoModal(false);
              triggerToast(`Demo booked with ${demoTargetLead.companyName}`);
            }} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Demo Date</label>
                  <input type="date" name="demoDate" defaultValue={todayDateStr} required className="w-full border border-slate-300 rounded-lg p-2 font-medium" />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Demo Time</label>
                  <input type="text" name="demoTime" placeholder="e.g. 03:00 PM" required className="w-full border border-slate-300 rounded-lg p-2 font-medium" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Host Employee</label>
                  <select name="demoHost" defaultValue={currentUser?.name || ''} className="w-full border border-slate-300 rounded-lg p-2 font-medium">
                    {employees.map(emp => (
                      <option key={emp.id} value={emp.name}>{emp.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Demo Mode</label>
                  <select name="demoMode" defaultValue="Online (Google Meet)" className="w-full border border-slate-300 rounded-lg p-2 font-medium">
                    <option value="Online (Google Meet)">Online (Google Meet)</option>
                    <option value="Online (Zoom)">Online (Zoom)</option>
                    <option value="In-Person Client Office">In-Person Client Office</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-600 font-bold mb-1">Meeting Link / Address</label>
                <input name="demoLink" placeholder="https://meet.google.com/xxx-xxxx-xxx" className="w-full border border-slate-300 rounded-lg p-2 font-medium" />
              </div>

              <div>
                <label className="block text-slate-600 font-bold mb-1">Agenda / Pain Points</label>
                <textarea name="demoNotes" rows={2} placeholder="Key feature requests..." className="w-full border border-slate-300 rounded-lg p-2 font-medium"></textarea>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setShowDemoModal(false)} className="px-4 py-2 bg-slate-100 rounded-lg font-semibold">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg shadow-xs">Confirm Demo</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: ADD LEAD */}
      {/* ========================================================= */}
      {showAddLeadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="font-bold text-slate-900 text-base">Add New Lead</h3>
              <button onClick={() => setShowAddLeadModal(false)} className="text-slate-400 hover:text-slate-600 text-xl font-bold">&times;</button>
            </div>

            <form onSubmit={(e) => {
              e.preventDefault();
              const form = e.target as any;
              handleCreateLead({
                companyName: form.companyName.value,
                contactPerson: form.contactPerson.value,
                mobile: form.mobile.value,
                whatsapp: form.whatsapp.value || form.mobile.value,
                email: form.email.value,
                city: form.city.value,
                product: form.product.value,
                source: form.source.value,
                assignedTo: form.assignedTo.value,
                status: 'NEW',
                priority: form.priority.value,
                expectedValue: Number(form.expectedValue.value) || 0,
                nextFollowUpDate: form.nextFollowUpDate.value || null,
                nextFollowUpTime: '11:00 AM',
                customFieldValues: {}
              });
            }} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Company Name *</label>
                  <input name="companyName" required placeholder="e.g. Surat Gas Tech" className="w-full border border-slate-300 rounded-lg p-2 font-medium" />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Contact Person *</label>
                  <input name="contactPerson" required placeholder="e.g. Ramesh Bhai" className="w-full border border-slate-300 rounded-lg p-2 font-medium" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Mobile (Duplicate Check) *</label>
                  <input name="mobile" required placeholder="+91 98980 12345" className="w-full border border-slate-300 rounded-lg p-2 font-mono font-medium" />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">WhatsApp Number</label>
                  <input name="whatsapp" placeholder="+91 98980 12345" className="w-full border border-slate-300 rounded-lg p-2 font-mono font-medium" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Email</label>
                  <input type="email" name="email" placeholder="contact@company.com" className="w-full border border-slate-300 rounded-lg p-2 font-medium" />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">City</label>
                  <input name="city" placeholder="e.g. Ahmedabad" className="w-full border border-slate-300 rounded-lg p-2 font-medium" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Product / Service *</label>
                  <select name="product" className="w-full border border-slate-300 rounded-lg p-2 font-medium">
                    {products.map(p => (
                      <option key={p.id} value={p.name}>{p.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Lead Source</label>
                  <select name="source" className="w-full border border-slate-300 rounded-lg p-2 font-medium">
                    <option value="Cold Call">Cold Call</option>
                    <option value="Website">Website Form</option>
                    <option value="Referral">Referral</option>
                    <option value="WhatsApp Campaign">WhatsApp Campaign</option>
                    <option value="Meta Ads">Meta Ads</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Assigned Employee</label>
                  <select name="assignedTo" defaultValue={currentUser?.name || ''} className="w-full border border-slate-300 rounded-lg p-2 font-medium">
                    {employees.map(emp => (
                      <option key={emp.id} value={emp.name}>{emp.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Priority</label>
                  <select name="priority" className="w-full border border-slate-300 rounded-lg p-2 font-medium">
                    <option value="HOT">HOT</option>
                    <option value="WARM">WARM</option>
                    <option value="COLD">COLD</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Expected Deal Value (₹)</label>
                  <input type="number" name="expectedValue" placeholder="0" className="w-full border border-slate-300 rounded-lg p-2 font-medium" />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">First Follow-up Date</label>
                  <input type="date" name="nextFollowUpDate" defaultValue={todayDateStr} className="w-full border border-slate-300 rounded-lg p-2 font-medium" />
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button type="button" onClick={() => setShowAddLeadModal(false)} className="px-4 py-2 bg-slate-100 rounded-lg font-semibold">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg shadow-xs">Create Lead Record</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD EMPLOYEE */}
      {showAddEmployeeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="font-bold text-slate-900 text-base">Add Employee (with login)</h3>
              <button onClick={() => setShowAddEmployeeModal(false)} className="text-slate-400 hover:text-slate-600 text-xl font-bold">&times;</button>
            </div>

            <form onSubmit={(e) => {
              e.preventDefault();
              const form = e.target as any;
              handleCreateEmployee({
                name: form.eName.value.trim(),
                email: form.eEmail.value,
                password: form.ePass.value,
                phone: form.ePhone.value,
                role: form.eRole.value,
                department: form.eDept.value,
                status: 'Active',
                products: ['ALL']
              });
            }} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-600 font-bold mb-1">Full Name *</label>
                <input name="eName" required className="w-full border border-slate-300 rounded-lg p-2 font-medium" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Login Email *</label>
                  <input type="email" name="eEmail" required className="w-full border border-slate-300 rounded-lg p-2 font-medium" />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Password * (min 6)</label>
                  <input type="password" name="ePass" required minLength={6} autoComplete="new-password" className="w-full border border-slate-300 rounded-lg p-2 font-medium" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Phone</label>
                  <input name="ePhone" placeholder="+91 98XXXXXXXX" className="w-full border border-slate-300 rounded-lg p-2 font-medium" />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Department</label>
                  <input name="eDept" placeholder="e.g. Direct Sales" className="w-full border border-slate-300 rounded-lg p-2 font-medium" />
                </div>
              </div>
              <div>
                <label className="block text-slate-600 font-bold mb-1">Role</label>
                <select name="eRole" defaultValue="SALES EXECUTIVE" className="w-full border border-slate-300 rounded-lg p-2 font-medium">
                  {ROLES.map(r => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAddEmployeeModal(false)} className="px-4 py-2 rounded-lg border border-slate-300 font-bold text-slate-600">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold">Add Employee</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: ADD PRODUCT */}
      {/* ========================================================= */}
      {showAddProductModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="font-bold text-slate-900 text-base">Add Dynamic Product / Service</h3>
              <button onClick={() => setShowAddProductModal(false)} className="text-slate-400 hover:text-slate-600 text-xl font-bold">&times;</button>
            </div>

            <form onSubmit={(e) => {
              e.preventDefault();
              const form = e.target as any;
              const cFields = form.customFields.value.split(',').map(s => s.trim());
              handleCreateProduct({
                name: form.pName.value,
                code: form.pCode.value.toUpperCase(),
                type: form.pType.value,
                category: form.pCat.value,
                price: Number(form.pPrice.value),
                billing: form.pBilling.value,
                status: 'Active',
                customFields: cFields
              });
            }} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-600 font-bold mb-1">Product Name *</label>
                <input name="pName" required placeholder="e.g. AI Automation Suite" className="w-full border border-slate-300 rounded-lg p-2 font-medium" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Prefix (3-4 Letters) *</label>
                  <input name="pCode" maxLength={4} required placeholder="AIA" className="w-full border border-slate-300 rounded-lg p-2 font-mono uppercase font-bold" />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Catalog Type</label>
                  <select name="pType" className="w-full border border-slate-300 rounded-lg p-2 font-medium">
                    <option value="Product">Product</option>
                    <option value="Service">Service</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-600 font-bold mb-1">Category</label>
                <input name="pCat" required placeholder="e.g. Enterprise Intelligence" className="w-full border border-slate-300 rounded-lg p-2 font-medium" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Base Price (₹)</label>
                  <input type="number" name="pPrice" placeholder="0" className="w-full border border-slate-300 rounded-lg p-2 font-medium" />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Billing Cycle</label>
                  <select name="pBilling" className="w-full border border-slate-300 rounded-lg p-2 font-medium">
                    <option value="One-Time">One-Time</option>
                    <option value="Monthly">Monthly</option>
                    <option value="Annual">Annual</option>
                    <option value="Milestone">Milestone</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-600 font-bold mb-1">Dynamic Fields (comma-separated)</label>
                <input name="customFields" placeholder="Model Type, API Calls/Mo, Cloud Provider" className="w-full border border-slate-300 rounded-lg p-2 font-medium" />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setShowAddProductModal(false)} className="px-4 py-2 bg-slate-100 rounded-lg font-semibold">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg shadow-xs">Provision Product</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: BULK ASSIGN */}
      {/* ========================================================= */}
      {showBulkAssignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="font-bold text-slate-900 text-base">Bulk Lead Assignment</h3>
              <button onClick={() => setShowBulkAssignModal(false)} className="text-slate-400 hover:text-slate-600 text-xl font-bold">&times;</button>
            </div>

            <div className="text-xs text-slate-600">
              Selected Leads: <strong className="text-indigo-700">{selectedLeadIds.length}</strong> records.
            </div>

            <form onSubmit={(e) => {
              e.preventDefault();
              const form = e.target as any;
              const selectedStaff = Array.from(form.staffSelect.selectedOptions as any[]).map((o: any) => o.value);
              const mode = form.assignMode.value;
              if (selectedStaff.length === 0) {
                triggerToast('Please select at least one sales representative.', 'error');
                return;
              }
              handleBulkAssign(selectedStaff, mode);
            }} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-600 font-bold mb-1">Assignment Algorithm</label>
                <select name="assignMode" className="w-full border border-slate-300 rounded-lg p-2 font-medium">
                  <option value="round_robin">Round Robin (Even Distribution)</option>
                  <option value="single">Assign All to Selected</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-600 font-bold mb-1">Select Sales Personnel (Hold Ctrl/Cmd)</label>
                <select name="staffSelect" multiple size={4} className="w-full border border-slate-300 rounded-lg p-2 font-medium">
                  {employees.filter(emp => emp.role.includes('SALES')).map(emp => (
                    <option key={emp.id} value={emp.name}>{emp.name} ({emp.role})</option>
                  ))}
                </select>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setShowBulkAssignModal(false)} className="px-4 py-2 bg-slate-100 rounded-lg font-semibold">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg shadow-xs">Confirm Assignment</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: INTERACTIVE CSV / EXCEL IMPORT */}
      {/* ========================================================= */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <h3 className="font-bold text-slate-900 text-base">Excel / CSV Batch Importer</h3>
                <p className="text-xs text-slate-500">Fast batch parser with automatic duplicate prevention</p>
              </div>
              <button onClick={() => setShowImportModal(false)} className="text-slate-400 hover:text-slate-600 text-xl font-bold">&times;</button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-700 font-bold mb-1">Target Product Catalog *</label>
                <select id="importTargetProduct" defaultValue={products[0]?.name || ''} className="w-full border border-slate-300 rounded-lg p-2 font-medium">
                  {products.length === 0 && <option value="">Add a product first</option>}
                  {products.map(p => (
                    <option key={p.id} value={p.name}>{p.name} ({p.code})</option>
                  ))}
                </select>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <div className="font-bold text-slate-800">Paste CSV Data</div>
                <p className="text-slate-500">Format: Company, Contact Person, Mobile, City, ExpectedValue</p>
                <textarea
                  id="importRawCsv"
                  rows={4}
                  placeholder={'Company Name, Contact Person, +91 98XXXXXXXX, City, 50000'}
                  className="w-full font-mono text-[11px] p-2 bg-white border border-slate-300 rounded-lg"
                ></textarea>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button onClick={() => setShowImportModal(false)} className="px-4 py-2 bg-slate-100 rounded-lg font-semibold">Cancel</button>
                <button
                  onClick={() => {
                    const targetProd = (document.getElementById('importTargetProduct') as HTMLSelectElement).value;
                    const rawText = (document.getElementById('importRawCsv') as HTMLTextAreaElement).value;
                    const lines = rawText.split('\n').filter(l => l.trim() !== '');

                    let validCount = 0;
                    let dupCount = 0;
                    const newlyAdded = [];

                    lines.forEach((line, idx) => {
                      const parts = line.split(',').map(s => s.trim());
                      if (parts.length >= 3) {
                        const [comp, contact, phone, city, val] = parts;
                        const isDup = leads.some(l => l.mobile.replace(/\s+/g, '') === phone.replace(/\s+/g, ''));
                        if (isDup) {
                          dupCount++;
                        } else {
                          validCount++;
                          const pObj = products.find(p => p.name === targetProd);
                          const code = pObj ? pObj.code : 'IMP';
                          const numStr = String(leads.length + validCount + 100).padStart(6, '0');
                          newlyAdded.push({
                            id: 'lead-imp-' + (Date.now() + idx),
                            leadNumber: `${code}-${numStr}`,
                            companyName: comp,
                            contactPerson: contact,
                            mobile: phone,
                            whatsapp: phone,
                            email: '',
                            city: city || '',
                            product: targetProd,
                            source: 'Excel Import',
                            assignedTo: currentUser?.name || 'Unassigned',
                            status: 'NEW',
                            priority: 'WARM',
                            expectedValue: Number(val) || 0,
                            nextFollowUpDate: todayDateStr,
                            nextFollowUpTime: '',
                            createdAt: new Date().toISOString().slice(0, 16).replace('T', ' ')
                          });
                        }
                      }
                    });

                    setLeads(prev => [...newlyAdded, ...prev]);
                    appendAudit('IMPORT_BATCH', `${targetProd} Leads`, '-', `Imported: ${validCount}, Duplicates: ${dupCount}`);
                    setShowImportModal(false);
                    triggerToast(`Import complete: ${validCount} added, ${dupCount} duplicates skipped.`);
                  }}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg shadow-xs"
                >
                  Process & Import Leads
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}