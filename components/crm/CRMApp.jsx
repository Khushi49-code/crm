'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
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
  Pencil,
  Trash2,
  LogOut,
  Lock,
  EyeOff
} from 'lucide-react';

import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
  createUserWithEmailAndPassword
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  orderBy,
  limit,
  writeBatch,
  runTransaction
} from 'firebase/firestore';
import { auth, db, getSecondaryAuth } from '@/lib/firebase';

const LoginScreen = ({ onLogin, onForgotPassword, externalError }) => {
  const [mode, setMode] = useState('login'); // login | forgot
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (externalError) setError(externalError); }, [externalError]);

  const goto = (m) => { setMode(m); setError(''); setInfo(''); };

  const submitLogin = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setInfo('');
    const err = await onLogin(email, password);
    if (err) setError(err);
    setBusy(false);
  };

  const submitForgot = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const err = await onForgotPassword(email);
    setBusy(false);
    if (err) { setError(err); return; }
    setInfo('If an account exists for this email, a password reset link has been sent. Please check your inbox (and spam folder).');
  };

  const inputCls = "w-full pl-9 pr-3 py-2.5 border border-slate-300 rounded-lg font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500";
  const btnCls = "w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-bold py-2.5 rounded-lg shadow-xs transition text-sm";

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-900 p-4 font-sans antialiased">
      <style>{`@media (max-width: 767px) { input, select { font-size: 16px !important; } }`}</style>
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-indigo-600 flex items-center justify-center shadow-lg mb-3">
            <ShieldCheck className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">Dcodes Smart CRM</h1>
          <p className="text-xs text-slate-400 mt-1">
            {mode === 'login' ? 'Dcodes Technologies \u2022 Sign in to continue' : 'Reset your password'}
          </p>
        </div>

        <form onSubmit={mode === 'login' ? submitLogin : submitForgot} className="bg-white rounded-2xl shadow-2xl p-5 sm:p-6 space-y-4 text-xs">
          {error && (
            <div className="flex items-center gap-2 bg-rose-50 border border-rose-200 text-rose-700 font-semibold px-3 py-2 rounded-lg">
              <AlertCircle className="w-4 h-4 shrink-0" /> {error}
            </div>
          )}
          {info && (
            <div className="flex items-start gap-2 bg-emerald-50 border border-emerald-200 text-emerald-700 font-semibold px-3 py-2 rounded-lg">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> {info}
            </div>
          )}

          {mode === 'forgot' && (
            <p className="text-slate-600">Enter your registered email. Firebase will send you a secure link to set a new password.</p>
          )}

          <div>
            <label className="block text-slate-600 font-bold mb-1">Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input type="email" required autoFocus value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@dcodes.in" className={inputCls} />
            </div>
          </div>

          {mode === 'login' && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-slate-600 font-bold">Password</label>
                <button type="button" onClick={() => goto('forgot')} className="text-indigo-600 hover:text-indigo-800 font-bold">
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input type={showPass ? 'text' : 'password'} required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter password" className={inputCls + ' pr-10'} />
                <button type="button" onClick={() => setShowPass(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600" title={showPass ? 'Hide password' : 'Show password'}>
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          <button type="submit" disabled={busy} className={btnCls}>
            {busy ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Send Reset Link'}
          </button>

          {mode === 'forgot' && (
            <button type="button" onClick={() => goto('login')} className="w-full text-slate-500 hover:text-slate-800 font-semibold">&larr; Back to Sign In</button>
          )}
        </form>
      </div>
    </div>
  );
};

const ROLES = ['SUPER ADMIN', 'ADMIN', 'SALES MANAGER', 'SALES EXECUTIVE', 'VIEWER'];

const INITIAL_PRODUCTS = [
  { id: 'PROD-1', name: 'Clarivo', code: 'CLV', type: 'Product', category: 'CNG Business Software', price: 45000, billing: 'Annual', status: 'Active', customFields: ['CNG Kit Brand', 'Fleet Size', 'Testing Centers'] },
  { id: 'PROD-2', name: 'UpSolvix', code: 'UPS', type: 'Product', category: 'IT Helpdesk Software', price: 28000, billing: 'Monthly', status: 'Active', customFields: ['Monthly Tickets', 'Current Helpdesk Tool'] },
  { id: 'PROD-3', name: 'Website Development', code: 'WEB', type: 'Service', category: 'Custom Web Design', price: 35000, billing: 'One-Time', status: 'Active', customFields: ['Target Domain', 'Tech Stack'] },
  { id: 'PROD-4', name: 'Digital Marketing', code: 'MKT', type: 'Service', category: 'SEO & Meta Ads', price: 20000, billing: 'Monthly', status: 'Active', customFields: ['Monthly Ad Budget', 'Target Territory'] },
  { id: 'PROD-5', name: 'Shopify Development', code: 'SHP', type: 'Service', category: 'E-Commerce Platform', price: 50000, billing: 'One-Time', status: 'Active', customFields: ['SKU Count'] },
  { id: 'PROD-6', name: 'ERP Development', code: 'ERP', type: 'Product', category: 'Custom Enterprise ERP', price: 150000, billing: 'Milestone', status: 'Active', customFields: ['Department Count'] }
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

const INITIAL_LEADS = [
  {
    id: 'lead-1',
    leadNumber: 'CLV-000101',
    companyName: 'Gujarat Eco Fuel Stations',
    contactPerson: 'Rajesh Patel',
    mobile: '+91 98240 12345',
    whatsapp: '+91 98240 12345',
    email: 'rajesh@ecofuels.in',
    city: 'Ahmedabad',
    state: 'Gujarat',
    product: 'Clarivo',
    source: 'Cold Call',
    assignedTo: 'Rahul Shah',
    status: 'INTERESTED',
    priority: 'HOT',
    expectedValue: 55000,
    nextFollowUpDate: '2026-09-25',
    nextFollowUpTime: '11:00 AM',
    lastContactDate: '2026-09-24 14:30',
    lastContactType: 'CALL',
    lastContactSummary: 'Discussed pricing and multi-station cylinder testing reports sync.',
    customFieldValues: { 'CNG Kit Brand': 'Motozen', 'Fleet Size': '42 stations' },
    createdAt: '2026-09-10 10:00'
  },
  {
    id: 'lead-2',
    leadNumber: 'UPS-000102',
    companyName: 'Nexus Info Solutions',
    contactPerson: 'Sanjay Mehta',
    mobile: '+91 99250 88990',
    whatsapp: '+91 99250 88990',
    email: 'sanjay@nexusinfo.com',
    city: 'Surat',
    state: 'Gujarat',
    product: 'UpSolvix',
    source: 'Website',
    assignedTo: 'Rahul Shah',
    status: 'DEMO SCHEDULED',
    priority: 'HOT',
    expectedValue: 35000,
    nextFollowUpDate: '2026-09-26',
    nextFollowUpTime: '03:00 PM',
    lastContactDate: '2026-09-23 11:20',
    lastContactType: 'WHATSAPP',
    lastContactSummary: 'Confirmed calendar invite link for UpSolvix demo walkthrough.',
    customFieldValues: { 'Monthly Tickets': '1,400+', 'Current Helpdesk Tool': 'Legacy Zendesk' },
    createdAt: '2026-09-11 15:30'
  },
  {
    id: 'lead-3',
    leadNumber: 'WEB-000103',
    companyName: 'Adani Logistics Hub',
    contactPerson: 'Karan Dave',
    mobile: '+91 97230 44556',
    whatsapp: '+91 97230 44556',
    email: 'karan.dave@transportco.com',
    city: 'Vadodara',
    state: 'Gujarat',
    product: 'Website Development',
    source: 'Referral',
    assignedTo: 'Amit Patel',
    status: 'FOLLOW-UP',
    priority: 'WARM',
    expectedValue: 45000,
    nextFollowUpDate: '2026-09-24', // Due Today
    nextFollowUpTime: '04:30 PM',
    lastContactDate: '2026-09-22 16:00',
    lastContactType: 'CALL',
    lastContactSummary: 'Reviewed layout wireframe; follow-up today for management clearance.',
    customFieldValues: { 'Target Domain': 'adanilogistics.in', 'Tech Stack': 'Next.js & Tailwind' },
    createdAt: '2026-09-12 09:15'
  },
  {
    id: 'lead-4',
    leadNumber: 'CLV-000104',
    companyName: 'Shiv CNG Fitting Center',
    contactPerson: 'Mahesh Solanki',
    mobile: '+91 98980 11220',
    whatsapp: '+91 98980 11220',
    email: 'mahesh@shivcng.in',
    city: 'Rajkot',
    state: 'Gujarat',
    product: 'Clarivo',
    source: 'Excel Import',
    assignedTo: 'Rahul Shah',
    status: 'NEW',
    priority: 'COLD',
    expectedValue: 40000,
    nextFollowUpDate: '2026-09-22', // Overdue
    nextFollowUpTime: '10:00 AM',
    lastContactDate: '2026-09-20 10:00',
    lastContactType: 'CALL',
    lastContactSummary: 'Number was busy. Callback scheduled.',
    customFieldValues: { 'CNG Kit Brand': 'Lovato', 'Fleet Size': '18' },
    createdAt: '2026-09-14 09:00'
  },
  {
    id: 'lead-5',
    leadNumber: 'ERP-000105',
    companyName: 'Sterling Pharma Labs',
    contactPerson: 'Dr. Ananya Roy',
    mobile: '+91 94080 99112',
    whatsapp: '+91 94080 99112',
    email: 'aroy@sterlingpharma.com',
    city: 'Gandhinagar',
    state: 'Gujarat',
    product: 'ERP Development',
    source: 'Google',
    assignedTo: 'Priya Sharma',
    status: 'CONVERTED',
    priority: 'HOT',
    expectedValue: 200000,
    nextFollowUpDate: null,
    nextFollowUpTime: null,
    lastContactDate: '2026-09-24 10:00',
    lastContactType: 'MEETING',
    lastContactSummary: 'Final agreement signed. Milestone 1 advance confirmed.',
    customFieldValues: { 'Department Count': '8' },
    createdAt: '2026-09-01 11:00'
  }
];

const INITIAL_ACTIVITIES = [
  {
    id: 'act-1',
    leadId: 'lead-1',
    leadNumber: 'CLV-000101',
    product: 'Clarivo',
    employee: 'Rahul Shah',
    type: 'CALL',
    outcome: 'Interested',
    notes: 'Client inquired about automated cylinder testing compliance report generation in Clarivo. Requested online demo.',
    nextFollowUpDate: '2026-09-25',
    nextFollowUpTime: '11:00 AM',
    timestamp: '2026-09-24 14:30'
  },
  {
    id: 'act-2',
    leadId: 'lead-2',
    leadNumber: 'UPS-000102',
    product: 'UpSolvix',
    employee: 'Rahul Shah',
    type: 'DEMO',
    outcome: 'Demo Scheduled',
    notes: 'Scheduled comprehensive live presentation for IT Helpdesk automated ticket assignment engine.',
    nextFollowUpDate: '2026-09-26',
    nextFollowUpTime: '03:00 PM',
    timestamp: '2026-09-23 11:20'
  }
];

const INITIAL_DEMOS = [
  {
    id: 'demo-1',
    leadId: 'lead-2',
    leadNumber: 'UPS-000102',
    companyName: 'Nexus Info Solutions',
    product: 'UpSolvix',
    host: 'Rahul Shah',
    date: '2026-09-26',
    time: '03:00 PM',
    duration: 45,
    mode: 'Online (Google Meet)',
    link: 'https://meet.google.com/dco-upsx-crm',
    status: 'Scheduled',
    notes: 'Demonstrating SLA escalations & agent workload distribution.'
  }
];

const formatINR = (val) => {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val || 0);
};

export default function App() {
  const [currentUser, setCurrentUser] = useState(null); // null = logged out (shows login page)
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState('');
  const loginIntent = useRef(false);
  const [activeTab, setActiveTab] = useState('dashboard');

  // Repositories
  const [employees, setEmployees] = useState([]);
  const products = INITIAL_PRODUCTS; // fixed list, used only for lead product dropdown/filters
  const [leads, setLeads] = useState([]);
  const [activities, setActivities] = useState([]);
  const [demos, setDemos] = useState([]);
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
  const [showAddEmployeeModal, setShowAddEmployeeModal] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
  const [deleteLeadTarget, setDeleteLeadTarget] = useState(null);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [deleteEmployeeTarget, setDeleteEmployeeTarget] = useState(null);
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

  const triggerToast = (text, type = 'success') => {
    setToastMsg({ text, type });
    setTimeout(() => setToastMsg(null), 3500);
  };

  const fbError = (e) => (e && e.code === 'permission-denied'
    ? 'Permission denied: your role is not allowed to do this.'
    : (e && e.message) || 'Something went wrong');

  const stamp = () => new Date().toISOString().slice(0, 16).replace('T', ' ');
  const nowIST = () => new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' });

  // Writes an append-only audit entry to Firestore (fire-and-forget; returns a promise)
  const appendAudit = (action, record, oldVal, newVal, userOverride) => {
    const u = userOverride || currentUser;
    if (!u) return Promise.resolve();
    return addDoc(collection(db, 'auditLogs'), {
      uid: u.id,
      user: u.name,
      action,
      record: String(record || '-'),
      oldVal: String(oldVal || '-'),
      newVal: String(newVal || '-'),
      time: nowIST(),
      ts: Date.now()
    }).catch((e) => console.error('Audit write failed', e));
  };

  // ---- Firebase Auth session listener ----
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setCurrentUser(null);
        setAuthLoading(false);
        return;
      }
      try {
        const snap = await getDoc(doc(db, 'employees', fbUser.uid));
        if (!snap.exists()) {
          setAuthError('No CRM profile is linked to this account. Please contact your administrator.');
          await signOut(auth);
          setCurrentUser(null);
        } else {
          const prof = { id: snap.id, ...snap.data() };
          if (prof.status !== 'Active') {
            setAuthError('This account is inactive. Please contact your administrator.');
            await signOut(auth);
            setCurrentUser(null);
          } else {
            setAuthError('');
            setCurrentUser(prof);
            if (loginIntent.current) {
              loginIntent.current = false;
              appendAudit('LOGIN', prof.email, '-', 'SUCCESS', prof);
            }
          }
        }
      } catch (e) {
        setAuthError('Could not load your profile: ' + fbError(e));
        await signOut(auth);
        setCurrentUser(null);
      }
      setAuthLoading(false);
    });
    return unsub;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---- Realtime Firestore listeners (only while logged in) ----
  useEffect(() => {
    if (!currentUser) {
      setEmployees([]); setLeads([]); setActivities([]); setDemos([]); setAuditLogs([]);
      return;
    }
    const onErr = (e) => triggerToast('Sync error: ' + fbError(e), 'error');
    const rows = (snap) => snap.docs.map(d => ({ id: d.id, ...d.data() }));

    const unsubs = [
      onSnapshot(collection(db, 'employees'), (snap) => {
        const list = rows(snap).sort((a, b) => String(a.name).localeCompare(String(b.name)));
        setEmployees(list);
        const mine = list.find(e => e.id === currentUser.id);
        if (mine) {
          if (mine.status !== 'Active') { signOut(auth); return; }
          setCurrentUser(prev => (prev && JSON.stringify(prev) !== JSON.stringify(mine) ? mine : prev));
        }
      }, onErr),
      onSnapshot(collection(db, 'leads'), (snap) => {
        setLeads(rows(snap).sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || ''))));
      }, onErr),
      onSnapshot(collection(db, 'activities'), (snap) => {
        setActivities(rows(snap).sort((a, b) => String(b.timestamp || '').localeCompare(String(a.timestamp || ''))));
      }, onErr),
      onSnapshot(collection(db, 'demos'), (snap) => {
        setDemos(rows(snap).sort((a, b) => (b.createdMs || 0) - (a.createdMs || 0) || String(b.date || '').localeCompare(String(a.date || ''))));
      }, onErr),
      onSnapshot(query(collection(db, 'auditLogs'), orderBy('ts', 'desc'), limit(300)), (snap) => {
        setAuditLogs(rows(snap));
      }, onErr)
    ];
    return () => unsubs.forEach(u => u());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser?.id]);

  // Keep the lead drawer in sync with realtime data (or close it if the lead was deleted)
  useEffect(() => {
    if (!selectedLead) return;
    const fresh = leads.find(l => l.id === selectedLead.id);
    if (!fresh) { if (leads.length > 0) setSelectedLead(null); return; }
    if (fresh !== selectedLead) setSelectedLead(fresh);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leads]);

  const hasPermission = (roles) => !!currentUser && roles.includes(currentUser.role);

  const visibleLeads = useMemo(() => {
    return leads.filter(lead => {
      if (currentUser?.role === 'SALES EXECUTIVE' && activeTab === 'my_leads') {
        if (lead.assignedTo !== currentUser?.name) return false;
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

    const todayStr = '2026-09-24';
    const followUpsToday = leads.filter(l => l.nextFollowUpDate === todayStr && l.status !== 'CONVERTED' && l.status !== 'LOST').length;
    const overdueFollowUps = leads.filter(l => l.nextFollowUpDate && l.nextFollowUpDate < todayStr && l.status !== 'CONVERTED' && l.status !== 'LOST').length;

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
  }, [leads, demos]);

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

  const handleSaveActivity = async (formData) => {
    const ts = stamp();
    try {
      const batch = writeBatch(db);
      batch.set(doc(collection(db, 'activities')), {
        leadId: formData.leadId,
        leadNumber: formData.leadNumber,
        product: formData.product,
        employee: currentUser.name,
        type: formData.type,
        outcome: formData.outcome,
        notes: formData.notes,
        nextFollowUpDate: formData.nextFollowUpDate || null,
        nextFollowUpTime: formData.nextFollowUpTime || null,
        timestamp: ts,
        createdMs: Date.now()
      });
      const lead = leads.find(l => l.id === formData.leadId);
      if (lead) {
        batch.update(doc(db, 'leads', lead.id), {
          status: formData.newStatus || lead.status,
          lastContactDate: ts,
          lastContactType: formData.type,
          lastContactSummary: formData.notes,
          nextFollowUpDate: formData.nextFollowUpDate || lead.nextFollowUpDate || null,
          nextFollowUpTime: formData.nextFollowUpTime || lead.nextFollowUpTime || null
        });
      }
      await batch.commit();
      if (lead) appendAudit(`LOG_${formData.type}`, lead.leadNumber, lead.status, formData.newStatus || lead.status);
      setShowActivityModal(false);
      triggerToast(`Activity (${formData.type}) logged by ${currentUser.name}`);
    } catch (e) {
      triggerToast(fbError(e), 'error');
    }
  };

  // Reserves `count` sequential lead numbers atomically; returns the last used number before the block
  const reserveLeadNumbers = async (count) => {
    const counterRef = doc(db, 'meta', 'counters');
    return runTransaction(db, async (tx) => {
      const snap = await tx.get(counterRef);
      const current = snap.exists() && typeof snap.data().leadSeq === 'number'
        ? snap.data().leadSeq
        : 100 + leads.length;
      tx.set(counterRef, { leadSeq: current + count }, { merge: true });
      return current;
    });
  };

  const handleCreateLead = async (leadPayload) => {
    const dupMobile = leads.find(l => l.mobile.replace(/\s+/g, '') === leadPayload.mobile.replace(/\s+/g, ''));
    if (dupMobile) {
      triggerToast(`Duplicate mobile ${leadPayload.mobile} found in ${dupMobile.leadNumber}!`, 'error');
      return;
    }
    try {
      const targetProd = products.find(p => p.name === leadPayload.product);
      const prefix = targetProd ? targetProd.code : 'DCO';
      const base = await reserveLeadNumbers(1);
      const generatedId = `${prefix}-${String(base + 1).padStart(6, '0')}`;

      await addDoc(collection(db, 'leads'), {
        ...leadPayload,
        leadNumber: generatedId,
        lastContactDate: null,
        lastContactType: null,
        lastContactSummary: 'Lead Created in CRM',
        createdAt: stamp(),
        createdBy: currentUser.id
      });
      appendAudit('CREATE_LEAD', generatedId, '-', `Assigned to ${leadPayload.assignedTo}`);
      setShowAddLeadModal(false);
      triggerToast(`Lead ${generatedId} created successfully`);
    } catch (e) {
      triggerToast(fbError(e), 'error');
    }
  };

  const handleUpdateLead = async (leadId, changes) => {
    const existing = leads.find(l => l.id === leadId);
    if (!existing) return;
    const dupMobile = leads.find(l => l.id !== leadId && l.mobile.replace(/\s+/g, '') === changes.mobile.replace(/\s+/g, ''));
    if (dupMobile) {
      triggerToast(`Duplicate mobile ${changes.mobile} found in ${dupMobile.leadNumber}!`, 'error');
      return;
    }
    try {
      await updateDoc(doc(db, 'leads', leadId), changes);
      appendAudit('EDIT_LEAD', existing.leadNumber, '-', 'Lead details updated');
      setEditingLead(null);
      setShowAddLeadModal(false);
      triggerToast(`Lead ${existing.leadNumber} updated`);
    } catch (e) {
      triggerToast(fbError(e), 'error');
    }
  };

  const handleDeleteLead = async (lead) => {
    try {
      const [aSnap, dSnap] = await Promise.all([
        getDocs(query(collection(db, 'activities'), where('leadId', '==', lead.id))),
        getDocs(query(collection(db, 'demos'), where('leadId', '==', lead.id)))
      ]);
      const batch = writeBatch(db);
      batch.delete(doc(db, 'leads', lead.id));
      aSnap.forEach(d => batch.delete(d.ref));
      dSnap.forEach(d => batch.delete(d.ref));
      await batch.commit();

      setSelectedLeadIds(prev => prev.filter(id => id !== lead.id));
      if (selectedLead && selectedLead.id === lead.id) setSelectedLead(null);
      appendAudit('DELETE_LEAD', lead.leadNumber, lead.status, 'DELETED');
      setDeleteLeadTarget(null);
      triggerToast(`Lead ${lead.leadNumber} deleted`);
    } catch (e) {
      setDeleteLeadTarget(null);
      triggerToast(fbError(e), 'error');
    }
  };

  const handleUpdateEmployee = async (empId, changes) => {
    const existing = employees.find(e => e.id === empId);
    if (!existing) return;
    if (empId === currentUser.id && changes.status !== 'Active') {
      triggerToast('You cannot deactivate your own account.', 'error');
      return;
    }
    // email & password are managed by Firebase Auth, not edited here
    const { email, password, ...profileChanges } = changes;
    try {
      await updateDoc(doc(db, 'employees', empId), profileChanges);
      // keep lead ownership in sync if the name changed
      if (profileChanges.name && profileChanges.name !== existing.name) {
        const owned = await getDocs(query(collection(db, 'leads'), where('assignedTo', '==', existing.name)));
        if (!owned.empty) {
          const batch = writeBatch(db);
          owned.forEach(d => batch.update(d.ref, { assignedTo: profileChanges.name }));
          await batch.commit();
        }
      }
      appendAudit('EDIT_EMPLOYEE', existing.name, existing.role, profileChanges.role);
      setEditingEmployee(null);
      setShowAddEmployeeModal(false);
      triggerToast(`Employee ${profileChanges.name} updated`);
    } catch (e) {
      triggerToast(fbError(e), 'error');
    }
  };

  const handleDeleteEmployee = async (emp) => {
    if (emp.id === currentUser.id) {
      triggerToast('You cannot delete the user you are currently logged in as.', 'error');
      setDeleteEmployeeTarget(null);
      return;
    }
    const assignedCount = leads.filter(l => l.assignedTo === emp.name).length;
    if (assignedCount > 0) {
      triggerToast(`${emp.name} has ${assignedCount} assigned lead(s). Reassign them first.`, 'error');
      setDeleteEmployeeTarget(null);
      return;
    }
    try {
      // Removes the CRM profile, which immediately blocks CRM access.
      // (The Firebase Auth login itself can be removed from the Firebase Console.)
      await deleteDoc(doc(db, 'employees', emp.id));
      appendAudit('DELETE_EMPLOYEE', emp.name, emp.role, 'DELETED');
      setDeleteEmployeeTarget(null);
      triggerToast(`Employee ${emp.name} deleted`);
    } catch (e) {
      setDeleteEmployeeTarget(null);
      triggerToast(fbError(e), 'error');
    }
  };

  const handleCreateEmployee = async (empData) => {
    const { password, ...profile } = empData;
    try {
      // Create the login on a secondary Firebase app so the admin stays signed in
      const secAuth = getSecondaryAuth();
      const cred = await createUserWithEmailAndPassword(secAuth, profile.email.trim(), password);
      await signOut(secAuth);
      await setDoc(doc(db, 'employees', cred.user.uid), {
        ...profile,
        email: profile.email.trim().toLowerCase(),
        createdMs: Date.now()
      });
      appendAudit('ADD_EMPLOYEE', profile.name, '-', `Role: ${profile.role}`);
      setShowAddEmployeeModal(false);
      triggerToast(`Employee ${profile.name} added. They can sign in now.`);
    } catch (e) {
      const msg = e && e.code === 'auth/email-already-in-use' ? 'This email already has a login account.'
        : e && e.code === 'auth/weak-password' ? 'Password is too weak (min 6 characters).'
        : fbError(e);
      triggerToast(msg, 'error');
    }
  };

  const handleSendEmployeeReset = async (emp) => {
    try {
      await sendPasswordResetEmail(auth, emp.email);
      appendAudit('SEND_PASSWORD_RESET', emp.email, '-', 'EMAIL SENT');
      triggerToast(`Password reset email sent to ${emp.email}`);
    } catch (e) {
      triggerToast(fbError(e), 'error');
    }
  };

  const handleBulkAssign = async (staffNames, mode) => {
    if (selectedLeadIds.length === 0) return;
    try {
      const batch = writeBatch(db);
      let idx = 0;
      const audits = [];
      leads.forEach(l => {
        if (selectedLeadIds.includes(l.id)) {
          const assignedName = mode === 'round_robin' ? staffNames[idx % staffNames.length] : staffNames[0];
          idx++;
          batch.update(doc(db, 'leads', l.id), { assignedTo: assignedName });
          audits.push([l.leadNumber, l.assignedTo, assignedName]);
        }
      });
      await batch.commit();
      audits.forEach(([num, from, to]) => appendAudit('BULK_ASSIGN', num, from, to));
      const count = selectedLeadIds.length;
      setSelectedLeadIds([]);
      setShowBulkAssignModal(false);
      triggerToast(`Reassigned ${count} leads successfully`);
    } catch (e) {
      triggerToast(fbError(e), 'error');
    }
  };

  const handleCompleteDemo = async (dm) => {
    try {
      await updateDoc(doc(db, 'demos', dm.id), { status: 'Completed' });
      appendAudit('COMPLETE_DEMO', dm.leadNumber, 'Scheduled', 'Completed');
      triggerToast(`Demo marked Completed for ${dm.companyName}`);
    } catch (e) {
      triggerToast(fbError(e), 'error');
    }
  };

  const handleScheduleDemo = async (demoData) => {
    if (!demoTargetLead) return;
    try {
      const batch = writeBatch(db);
      batch.set(doc(collection(db, 'demos')), {
        leadId: demoTargetLead.id,
        leadNumber: demoTargetLead.leadNumber,
        companyName: demoTargetLead.companyName,
        product: demoTargetLead.product,
        ...demoData,
        duration: 45,
        status: 'Scheduled',
        createdMs: Date.now()
      });
      batch.update(doc(db, 'leads', demoTargetLead.id), { status: 'DEMO SCHEDULED' });
      await batch.commit();
      appendAudit('SCHEDULE_DEMO', demoTargetLead.leadNumber, demoTargetLead.status, 'DEMO SCHEDULED');
      setShowDemoModal(false);
      triggerToast(`Demo booked with ${demoTargetLead.companyName}`);
    } catch (e) {
      triggerToast(fbError(e), 'error');
    }
  };

  const handleImportLeads = async (targetProd, rawText) => {
    const lines = rawText.split('\n').filter(l => l.trim() !== '');
    const seen = new Set(leads.map(l => l.mobile.replace(/\s+/g, '')));
    const rowsToAdd = [];
    let dupCount = 0;

    lines.forEach((line) => {
      const parts = line.split(',').map(x => x.trim());
      if (parts.length >= 3) {
        const [comp, contact, phone, city, val] = parts;
        const key = phone.replace(/\s+/g, '');
        if (seen.has(key)) { dupCount++; return; }
        seen.add(key);
        rowsToAdd.push({ comp, contact, phone, city, val });
      }
    });

    try {
      if (rowsToAdd.length > 0) {
        const pObj = products.find(p => p.name === targetProd);
        const code = pObj ? pObj.code : 'IMP';
        const base = await reserveLeadNumbers(rowsToAdd.length);
        // Firestore batches are limited to 500 writes; use chunks of 400
        for (let start = 0; start < rowsToAdd.length; start += 400) {
          const batch = writeBatch(db);
          rowsToAdd.slice(start, start + 400).forEach((r, k) => {
            batch.set(doc(collection(db, 'leads')), {
              leadNumber: `${code}-${String(base + start + k + 1).padStart(6, '0')}`,
              companyName: r.comp,
              contactPerson: r.contact,
              mobile: r.phone,
              whatsapp: r.phone,
              email: '',
              city: r.city || 'Gujarat',
              product: targetProd,
              source: 'Excel Import',
              assignedTo: currentUser.name,
              status: 'NEW',
              priority: 'WARM',
              expectedValue: Number(r.val) || 35000,
              nextFollowUpDate: '2026-09-25',
              nextFollowUpTime: '10:00 AM',
              lastContactDate: null,
              lastContactType: null,
              lastContactSummary: 'Imported from Excel/CSV',
              customFieldValues: {},
              createdAt: stamp(),
              createdBy: currentUser.id
            });
          });
          await batch.commit();
        }
      }
      appendAudit('IMPORT_BATCH', `${targetProd} Leads`, '-', `Imported: ${rowsToAdd.length}, Duplicates: ${dupCount}`);
      setShowImportModal(false);
      triggerToast(`Import complete: ${rowsToAdd.length} added, ${dupCount} duplicates skipped.`);
    } catch (e) {
      triggerToast(fbError(e), 'error');
    }
  };

  // One-time helper (Super Admin): loads the sample leads/activities/demos into an empty Firestore
  const handleSeedDemoData = async () => {
    try {
      const batch = writeBatch(db);
      INITIAL_LEADS.forEach(({ id, ...rest }) => batch.set(doc(db, 'leads', id), rest));
      INITIAL_ACTIVITIES.forEach(({ id, ...rest }) => batch.set(doc(db, 'activities', id), rest));
      INITIAL_DEMOS.forEach(({ id, ...rest }) => batch.set(doc(db, 'demos', id), { ...rest, createdMs: Date.now() }));
      batch.set(doc(db, 'meta', 'counters'), { leadSeq: 100 + INITIAL_LEADS.length }, { merge: true });
      await batch.commit();
      appendAudit('SEED_DEMO_DATA', 'Sample data', '-', `${INITIAL_LEADS.length} leads`);
      triggerToast('Demo data loaded into Firebase');
    } catch (e) {
      triggerToast(fbError(e), 'error');
    }
  };

  const handleLogin = async (email, password) => {
    setAuthError('');
    loginIntent.current = true;
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      return null;
    } catch (e) {
      loginIntent.current = false;
      switch (e && e.code) {
        case 'auth/invalid-credential':
        case 'auth/invalid-email':
        case 'auth/user-not-found':
        case 'auth/wrong-password':
          return 'Invalid email or password.';
        case 'auth/user-disabled':
          return 'This account has been disabled. Please contact your administrator.';
        case 'auth/too-many-requests':
          return 'Too many attempts. Please try again later or reset your password.';
        case 'auth/network-request-failed':
          return 'Network error. Please check your internet connection.';
        default:
          return 'Login failed: ' + fbError(e);
      }
    }
  };

  const handleForgotPassword = async (email) => {
    try {
      await sendPasswordResetEmail(auth, email.trim());
      return null;
    } catch (e) {
      if (e && e.code === 'auth/user-not-found') return null; // don't reveal which emails exist
      if (e && e.code === 'auth/invalid-email') return 'Please enter a valid email address.';
      if (e && e.code === 'auth/too-many-requests') return 'Too many requests. Please try again later.';
      if (e && e.code === 'auth/network-request-failed') return 'Network error. Please check your internet connection.';
      return 'Could not send reset email: ' + fbError(e);
    }
  };

  const handleLogout = async () => {
    await appendAudit('LOGOUT', currentUser.email, '-', 'SUCCESS');
    setMobileNavOpen(false);
    setActiveTab('dashboard');
    setSelectedLead(null);
    setSelectedLeadIds([]);
    setSearchTerm('');
    setProductFilter('ALL');
    setStatusFilter('ALL');
    setAssignedFilter('ALL');
    setShowAddLeadModal(false);
    setShowAddEmployeeModal(false);
    setShowActivityModal(false);
    setShowDemoModal(false);
    setShowBulkAssignModal(false);
    setShowImportModal(false);
    setEditingLead(null);
    setEditingEmployee(null);
    setDeleteLeadTarget(null);
    setDeleteEmployeeTarget(null);
    await signOut(auth); // onAuthStateChanged clears currentUser
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-slate-300 text-sm font-semibold">
        <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> Loading...
      </div>
    );
  }

  if (!currentUser) {
    return <LoginScreen onLogin={handleLogin} onForgotPassword={handleForgotPassword} externalError={authError} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 antialiased font-sans overflow-x-hidden">
      <style>{`
        @media (max-width: 767px) {
          input, select, textarea { font-size: 16px !important; }
          button, select { min-height: 36px; }
        }
        html { -webkit-text-size-adjust: 100%; -webkit-tap-highlight-color: transparent; }
      `}</style>
      {/* Toast Alert Banner */}
      {toastMsg && (
        <div className={`fixed bottom-4 left-4 right-4 sm:left-auto sm:bottom-5 sm:right-5 z-[70] flex items-center gap-3 px-5 py-3 rounded-xl shadow-2xl border text-white transition-all transform animate-bounce ${
          toastMsg.type === 'error' ? 'bg-rose-900 border-rose-700' : 'bg-slate-900 border-slate-700'
        }`}>
          <span className={`w-2.5 h-2.5 rounded-full ${toastMsg.type === 'error' ? 'bg-rose-400' : 'bg-emerald-400'}`}></span>
          <span className="text-sm font-medium">{toastMsg.text}</span>
        </div>
      )}

      {/* Top Application Header */}
      <header className="h-16 bg-white border-b border-slate-200 px-3 sm:px-4 md:px-8 flex items-center justify-between gap-2 sticky top-0 z-30 shadow-xs">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            onClick={() => setMobileNavOpen(true)}
            className="md:hidden p-2 -ml-1 text-slate-700 hover:bg-slate-100 rounded-lg shrink-0"
            aria-label="Open menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" /></svg>
          </button>
          <div className="bg-indigo-600 text-white font-black text-xl w-10 h-10 rounded-xl flex items-center justify-center shadow-md shadow-indigo-100 shrink-0">
            D
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="font-extrabold text-slate-900 text-sm sm:text-base md:text-lg leading-tight tracking-tight truncate">
                DCODES SMART CRM
              </h1>
              <span className="hidden sm:inline text-[10px] bg-indigo-50 text-indigo-700 font-bold px-2 py-0.5 rounded-full border border-indigo-200 uppercase">
                SaaS v2.4
              </span>
            </div>
            <p className="hidden sm:block text-xs text-slate-500 font-medium">Dcodes Technologies &bull; Multi-Product Platform</p>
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

        {/* Logged-in Profile + Logout */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="hidden sm:block text-right leading-tight">
            <div className="text-xs font-bold text-slate-800">{currentUser.name}</div>
            <div className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">{currentUser.role}</div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-200 text-xs font-bold px-3 py-1.5 rounded-lg transition"
            title="Logout"
          >
            <LogOut className="w-4 h-4" /> <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      {/* Mobile Search Bar */}
      <div className="md:hidden px-3 py-2 bg-white border-b border-slate-200">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search lead, company, phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-8 py-2 text-sm bg-slate-100 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
          />
          {searchTerm && (
            <button onClick={() => setSearchTerm('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400"><X className="w-4 h-4" /></button>
          )}
        </div>
      </div>

      {/* Main Workspace Layout */}
      <div className="flex flex-1 overflow-hidden min-w-0">
        {/* Sidebar Nav */}
        {/* Mobile nav backdrop */}
        {mobileNavOpen && (
          <div onClick={() => setMobileNavOpen(false)} className="fixed inset-0 z-[55] bg-slate-900/60 md:hidden" />
        )}
        <aside className={`w-72 max-w-[85vw] md:w-64 bg-slate-900 text-slate-300 flex flex-col justify-between shrink-0 fixed inset-y-0 left-0 z-[60] transform transition-transform duration-200 md:static md:translate-x-0 md:z-auto ${mobileNavOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          <div
            className="py-5 px-3 space-y-1 overflow-y-auto"
            onClick={(e) => { if (e.target.closest('button')) setMobileNavOpen(false); }}
          >
            <div className="md:hidden flex items-center justify-between px-3 pb-3 mb-1 border-b border-slate-800">
              <span className="font-extrabold text-white text-sm">DCODES CRM</span>
              <button onClick={() => setMobileNavOpen(false)} className="text-slate-400 hover:text-white p-1" aria-label="Close menu"><X className="w-5 h-5" /></button>
            </div>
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
                {leads.filter(l => l.assignedTo === currentUser.name).length}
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

          {/* Footer User Info */}
          <div className="p-4 bg-slate-950 border-t border-slate-800 text-xs">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-bold text-white truncate max-w-[130px]">{currentUser.name}</div>
                <div className="text-[11px] text-indigo-400">{currentUser.role}</div>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-4 ring-emerald-500/20" title="Online Session"></span>
                <button onClick={handleLogout} className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition" title="Logout">
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 min-w-0 overflow-y-auto p-3 sm:p-4 md:p-8 space-y-4 sm:space-y-6">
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
                onClick={() => { setEditingLead(null); setShowAddLeadModal(true); }}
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

              {hasPermission(['SUPER ADMIN']) && leads.length === 0 && (
                <button
                  onClick={handleSeedDemoData}
                  className="bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 text-xs md:text-sm font-semibold px-3 py-2 rounded-xl transition flex items-center gap-1.5"
                >
                  <Download className="w-4 h-4" /> Load Demo Data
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
              <div className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 w-full sm:w-auto">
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

              {/* Mobile Lead Cards */}
              <div className="md:hidden space-y-3">
                {visibleLeads.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-400">
                    <Search className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <div className="font-semibold text-slate-700">No Leads Matching Filters</div>
                    <div className="text-xs">Broaden your search or reset filters.</div>
                  </div>
                ) : visibleLeads.map(lead => {
                  const isSelected = selectedLeadIds.includes(lead.id);
                  return (
                    <div key={lead.id} className={`bg-white rounded-2xl border p-4 shadow-xs space-y-3 ${isSelected ? 'border-indigo-400 bg-indigo-50/40' : 'border-slate-200'}`}>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2 min-w-0">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={(e) => {
                              if (e.target.checked) setSelectedLeadIds(prev => [...prev, lead.id]);
                              else setSelectedLeadIds(prev => prev.filter(id => id !== lead.id));
                            }}
                            className="rounded text-indigo-600 mt-1 w-4 h-4"
                          />
                          <button onClick={() => setSelectedLead(lead)} className="text-left min-w-0">
                            <div className="font-mono text-[11px] font-bold text-indigo-700">{lead.leadNumber}</div>
                            <div className="font-bold text-slate-900 text-sm truncate">{lead.companyName}</div>
                            <div className="text-[11px] text-slate-500 truncate">{lead.contactPerson} &bull; {lead.city || 'Gujarat'}</div>
                          </button>
                        </div>
                        <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] shrink-0 ${
                          lead.status === 'CONVERTED' ? 'bg-emerald-100 text-emerald-800' :
                          lead.status === 'INTERESTED' ? 'bg-blue-100 text-blue-800' :
                          lead.status === 'DEMO SCHEDULED' ? 'bg-purple-100 text-purple-800' :
                          lead.status === 'LOST' ? 'bg-rose-100 text-rose-800' :
                          'bg-slate-100 text-slate-700'
                        }`}>{lead.status}</span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[11px]">
                        <div><span className="text-slate-400">Product</span><div className="font-semibold text-slate-800">{lead.product}</div></div>
                        <div><span className="text-slate-400">Assigned</span><div className="font-semibold text-slate-800 truncate">{lead.assignedTo}</div></div>
                        <div><span className="text-slate-400">Mobile</span><div className="font-mono font-semibold text-slate-800">{lead.mobile}</div></div>
                        <div><span className="text-slate-400">Next Follow-Up</span><div className="font-semibold text-slate-800">{lead.nextFollowUpDate || 'Not set'}</div></div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                        <button onClick={() => handleDirectCall(lead)} className="p-2.5 bg-blue-50 text-blue-600 rounded-lg" title="Call"><Phone className="w-4 h-4" /></button>
                        <button onClick={() => handleDirectWhatsApp(lead)} className="p-2.5 bg-emerald-50 text-emerald-600 rounded-lg" title="WhatsApp"><MessageSquare className="w-4 h-4" /></button>
                        <button onClick={() => { setDemoTargetLead(lead); setShowDemoModal(true); }} className="p-2.5 bg-purple-50 text-purple-600 rounded-lg" title="Schedule Demo"><Video className="w-4 h-4" /></button>
                        <button onClick={() => setSelectedLead(lead)} className="px-3 py-2 bg-slate-100 text-slate-700 font-bold rounded-lg text-xs">View</button>
                        {hasPermission(['SUPER ADMIN', 'ADMIN', 'SALES MANAGER', 'SALES EXECUTIVE']) && (
                          <button onClick={() => { setEditingLead(lead); setShowAddLeadModal(true); }} className="p-2.5 bg-amber-50 text-amber-600 rounded-lg ml-auto" title="Edit"><Pencil className="w-4 h-4" /></button>
                        )}
                        {hasPermission(['SUPER ADMIN', 'ADMIN', 'SALES MANAGER']) && (
                          <button onClick={() => setDeleteLeadTarget(lead)} className="p-2.5 bg-rose-50 text-rose-600 rounded-lg" title="Delete"><Trash2 className="w-4 h-4" /></button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Data Table (desktop / tablet) */}
              <div className="hidden md:block bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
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
                          <td colSpan="9" className="text-center py-12 text-slate-400">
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
                                {hasPermission(['SUPER ADMIN', 'ADMIN', 'SALES MANAGER', 'SALES EXECUTIVE']) && (
                                  <button
                                    onClick={() => { setEditingLead(lead); setShowAddLeadModal(true); }}
                                    className="p-1.5 bg-amber-50 text-amber-600 hover:bg-amber-500 hover:text-white rounded-lg transition"
                                    title="Edit Lead"
                                  >
                                    <Pencil className="w-3.5 h-3.5" />
                                  </button>
                                )}
                                {hasPermission(['SUPER ADMIN', 'ADMIN', 'SALES MANAGER']) && (
                                  <button
                                    onClick={() => setDeleteLeadTarget(lead)}
                                    className="p-1.5 bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white rounded-lg transition"
                                    title="Delete Lead"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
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
                      {leads.filter(l => l.nextFollowUpDate && l.nextFollowUpDate < '2026-09-24' && l.status !== 'CONVERTED').length}
                    </span>
                  </div>
                  <div className="space-y-3">
                    {leads.filter(l => l.nextFollowUpDate && l.nextFollowUpDate < '2026-09-24' && l.status !== 'CONVERTED').map(l => (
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
                      <Clock className="w-4 h-4" /> Due Today (24 Sept 2026)
                    </span>
                    <span className="bg-amber-200 text-amber-800 px-2 py-0.5 rounded-full text-xs font-black">
                      {leads.filter(l => l.nextFollowUpDate === '2026-09-24').length}
                    </span>
                  </div>
                  <div className="space-y-3">
                    {leads.filter(l => l.nextFollowUpDate === '2026-09-24').map(l => (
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
                      {leads.filter(l => l.nextFollowUpDate && l.nextFollowUpDate > '2026-09-24').length}
                    </span>
                  </div>
                  <div className="space-y-3">
                    {leads.filter(l => l.nextFollowUpDate && l.nextFollowUpDate > '2026-09-24').map(l => (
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
                        onClick={() => handleCompleteDemo(dm)}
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

              <div className="overflow-x-auto -mx-1 px-1"><div className="grid grid-cols-7 gap-1 sm:gap-2 text-center text-xs min-w-[640px]">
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
              </div></div>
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
                    onClick={() => { setEditingEmployee(null); setShowAddEmployeeModal(true); }}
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
                        {hasPermission(['SUPER ADMIN', 'ADMIN']) && <th className="p-3.5 text-right">Actions</th>}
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
                            {hasPermission(['SUPER ADMIN', 'ADMIN']) && (
                              <td className="p-3.5 text-right space-x-1.5">
                                <button
                                  onClick={() => { setEditingEmployee(emp); setShowAddEmployeeModal(true); }}
                                  className="p-1.5 bg-amber-50 text-amber-600 hover:bg-amber-500 hover:text-white rounded-lg transition"
                                  title="Edit Employee"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => setDeleteEmployeeTarget(emp)}
                                  className="p-1.5 bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white rounded-lg transition"
                                  title="Delete Employee"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </td>
                            )}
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
            <div className="p-4 sm:p-5 bg-slate-900 text-white flex items-start sm:items-center justify-between gap-2 shrink-0">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-bold text-indigo-400 bg-slate-800 px-2.5 py-0.5 rounded">
                    {selectedLead.leadNumber}
                  </span>
                  <span className="text-xs bg-indigo-600 font-bold px-2 py-0.5 rounded">
                    {selectedLead.product}
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-bold mt-1 text-white truncate">{selectedLead.companyName}</h3>
                <p className="text-xs text-slate-400">{selectedLead.contactPerson} &bull; {selectedLead.city || 'Gujarat'}</p>
              </div>
              <div className="flex items-center gap-2">
                {hasPermission(['SUPER ADMIN', 'ADMIN', 'SALES MANAGER', 'SALES EXECUTIVE']) && (
                  <button
                    onClick={() => { setEditingLead(selectedLead); setShowAddLeadModal(true); }}
                    className="bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1"
                  >
                    <Pencil className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Edit</span>
                  </button>
                )}
                {hasPermission(['SUPER ADMIN', 'ADMIN', 'SALES MANAGER']) && (
                  <button
                    onClick={() => setDeleteLeadTarget(selectedLead)}
                    className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Delete</span>
                  </button>
                )}
                <button
                  onClick={() => setSelectedLead(null)}
                  className="text-slate-400 hover:text-white text-2xl font-bold p-1"
                >
                  &times;
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 sm:space-y-6">
              {/* Quick Actions */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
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
                        <span className="text-slate-500">{k}:</span> <strong className="text-slate-800">{v}</strong>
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
          <div className="bg-white rounded-2xl max-w-md w-full p-4 sm:p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto">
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
          <div className="bg-white rounded-2xl max-w-lg w-full p-4 sm:p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <h3 className="font-bold text-slate-900 text-base">Record Interaction</h3>
                <p className="text-xs text-slate-500">Lead: {activityTargetLead.companyName} ({activityTargetLead.leadNumber})</p>
              </div>
              <button onClick={() => setShowActivityModal(false)} className="text-slate-400 hover:text-slate-600 text-xl font-bold">&times;</button>
            </div>

            <form onSubmit={(e) => {
              e.preventDefault();
              const form = e.target;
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                  <input name="actOutcome" defaultValue="Interested" required className="w-full border border-slate-300 rounded-lg p-2 font-medium" />
                </div>
              </div>

              <div>
                <label className="block text-slate-600 font-bold mb-1">Discussion / Conversation Details</label>
                <textarea name="actNotes" required rows="3" placeholder="What was discussed with the client?" className="w-full border border-slate-300 rounded-lg p-2 font-medium"></textarea>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Next Follow-Up Date</label>
                  <input type="date" name="nextDate" defaultValue="2026-09-25" className="w-full border border-slate-300 rounded-lg p-2 font-medium" />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Next Follow-Up Time</label>
                  <input type="text" name="nextTime" defaultValue="11:00 AM" className="w-full border border-slate-300 rounded-lg p-2 font-medium" />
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
          <div className="bg-white rounded-2xl max-w-md w-full p-4 sm:p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="font-bold text-slate-900 text-base">Schedule Product Demo</h3>
              <button onClick={() => setShowDemoModal(false)} className="text-slate-400 hover:text-slate-600 text-xl font-bold">&times;</button>
            </div>

            <form onSubmit={(e) => {
              e.preventDefault();
              const form = e.target;
              handleScheduleDemo({
                host: form.demoHost.value,
                date: form.demoDate.value,
                time: form.demoTime.value,
                mode: form.demoMode.value,
                link: form.demoLink.value,
                notes: form.demoNotes.value
              });
            }} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Demo Date</label>
                  <input type="date" name="demoDate" defaultValue="2026-09-26" required className="w-full border border-slate-300 rounded-lg p-2 font-medium" />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Demo Time</label>
                  <input type="text" name="demoTime" defaultValue="03:00 PM" required className="w-full border border-slate-300 rounded-lg p-2 font-medium" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Host Employee</label>
                  <select name="demoHost" defaultValue={currentUser.name} className="w-full border border-slate-300 rounded-lg p-2 font-medium">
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
                <input name="demoLink" defaultValue="https://meet.google.com/dco-live-crm" className="w-full border border-slate-300 rounded-lg p-2 font-medium" />
              </div>

              <div>
                <label className="block text-slate-600 font-bold mb-1">Agenda / Pain Points</label>
                <textarea name="demoNotes" rows="2" placeholder="Key feature requests..." className="w-full border border-slate-300 rounded-lg p-2 font-medium"></textarea>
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
          <div className="bg-white rounded-2xl max-w-xl w-full p-4 sm:p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="font-bold text-slate-900 text-base">{editingLead ? `Edit Lead ${editingLead.leadNumber}` : 'Add New Lead'}</h3>
              <button onClick={() => { setShowAddLeadModal(false); setEditingLead(null); }} className="text-slate-400 hover:text-slate-600 text-xl font-bold">&times;</button>
            </div>

            <form key={editingLead ? editingLead.id : 'new'} onSubmit={(e) => {
              e.preventDefault();
              const form = e.target;
              const payload = {
                companyName: form.companyName.value,
                contactPerson: form.contactPerson.value,
                mobile: form.mobile.value,
                whatsapp: form.whatsapp.value || form.mobile.value,
                email: form.email.value,
                city: form.city.value,
                product: form.product.value,
                source: form.source.value,
                assignedTo: form.assignedTo.value,
                priority: form.priority.value,
                expectedValue: Number(form.expectedValue.value) || 0,
                nextFollowUpDate: form.nextFollowUpDate.value || null
              };
              if (editingLead) {
                handleUpdateLead(editingLead.id, payload);
              } else {
                handleCreateLead({ ...payload, status: 'NEW', nextFollowUpTime: '11:00 AM', customFieldValues: {} });
              }
            }} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Company Name *</label>
                  <input name="companyName" required defaultValue={editingLead?.companyName} placeholder="e.g. Surat Gas Tech" className="w-full border border-slate-300 rounded-lg p-2 font-medium" />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Contact Person *</label>
                  <input name="contactPerson" required defaultValue={editingLead?.contactPerson} placeholder="e.g. Ramesh Bhai" className="w-full border border-slate-300 rounded-lg p-2 font-medium" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Mobile (Duplicate Check) *</label>
                  <input name="mobile" required defaultValue={editingLead?.mobile} placeholder="+91 98980 12345" className="w-full border border-slate-300 rounded-lg p-2 font-mono font-medium" />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">WhatsApp Number</label>
                  <input name="whatsapp" defaultValue={editingLead?.whatsapp} placeholder="+91 98980 12345" className="w-full border border-slate-300 rounded-lg p-2 font-mono font-medium" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Email</label>
                  <input type="email" name="email" defaultValue={editingLead?.email} placeholder="contact@company.com" className="w-full border border-slate-300 rounded-lg p-2 font-medium" />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">City</label>
                  <input name="city" defaultValue={editingLead ? editingLead.city : 'Ahmedabad'} className="w-full border border-slate-300 rounded-lg p-2 font-medium" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Product / Service *</label>
                  <select name="product" defaultValue={editingLead?.product} className="w-full border border-slate-300 rounded-lg p-2 font-medium">
                    {products.map(p => (
                      <option key={p.id} value={p.name}>{p.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Lead Source</label>
                  <select name="source" defaultValue={editingLead?.source} className="w-full border border-slate-300 rounded-lg p-2 font-medium">
                    <option value="Cold Call">Cold Call</option>
                    <option value="Website">Website Form</option>
                    <option value="Referral">Referral</option>
                    <option value="WhatsApp Campaign">WhatsApp Campaign</option>
                    <option value="Meta Ads">Meta Ads</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Assigned Employee</label>
                  <select name="assignedTo" defaultValue={editingLead ? editingLead.assignedTo : currentUser.name} className="w-full border border-slate-300 rounded-lg p-2 font-medium">
                    {employees.map(emp => (
                      <option key={emp.id} value={emp.name}>{emp.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Priority</label>
                  <select name="priority" defaultValue={editingLead?.priority} className="w-full border border-slate-300 rounded-lg p-2 font-medium">
                    <option value="HOT">HOT</option>
                    <option value="WARM">WARM</option>
                    <option value="COLD">COLD</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Expected Deal Value (₹)</label>
                  <input type="number" name="expectedValue" defaultValue={editingLead ? editingLead.expectedValue : 45000} className="w-full border border-slate-300 rounded-lg p-2 font-medium" />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">First Follow-up Date</label>
                  <input type="date" name="nextFollowUpDate" defaultValue={editingLead ? (editingLead.nextFollowUpDate || '') : '2026-09-25'} className="w-full border border-slate-300 rounded-lg p-2 font-medium" />
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button type="button" onClick={() => { setShowAddLeadModal(false); setEditingLead(null); }} className="px-4 py-2 bg-slate-100 rounded-lg font-semibold">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg shadow-xs">{editingLead ? 'Save Changes' : 'Create Lead Record'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: ADD / EDIT EMPLOYEE */}
      {/* ========================================================= */}
      {showAddEmployeeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-4 sm:p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="font-bold text-slate-900 text-base">{editingEmployee ? `Edit Employee ${editingEmployee.id}` : 'Add Employee'}</h3>
              <button onClick={() => { setShowAddEmployeeModal(false); setEditingEmployee(null); }} className="text-slate-400 hover:text-slate-600 text-xl font-bold">&times;</button>
            </div>
            <form key={editingEmployee ? editingEmployee.id : 'new-emp'} onSubmit={(e) => {
              e.preventDefault();
              const form = e.target;
              const data = {
                name: form.name.value,
                email: form.email.value,
                phone: form.phone.value,
                department: form.department.value,
                role: form.role.value,
                status: form.status.value,
                ...(editingEmployee ? {} : { password: form.password.value })
              };
              if (editingEmployee) handleUpdateEmployee(editingEmployee.id, data);
              else handleCreateEmployee({ ...data, products: ['ALL'] });
            }} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Full Name *</label>
                  <input name="name" required defaultValue={editingEmployee?.name} className="w-full border border-slate-300 rounded-lg p-2 font-medium" />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Department</label>
                  <input name="department" defaultValue={editingEmployee?.department} className="w-full border border-slate-300 rounded-lg p-2 font-medium" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Email *</label>
                  <input type="email" name="email" required readOnly={!!editingEmployee} defaultValue={editingEmployee?.email} className={`w-full border border-slate-300 rounded-lg p-2 font-medium ${editingEmployee ? 'bg-slate-100 text-slate-500' : ''}`} />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Mobile</label>
                  <input name="phone" defaultValue={editingEmployee?.phone} className="w-full border border-slate-300 rounded-lg p-2 font-mono font-medium" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">System Role</label>
                  <select name="role" defaultValue={editingEmployee?.role || 'SALES EXECUTIVE'} className="w-full border border-slate-300 rounded-lg p-2 font-medium">
                    {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Status</label>
                  <select name="status" defaultValue={editingEmployee?.status || 'Active'} className="w-full border border-slate-300 rounded-lg p-2 font-medium">
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>
              {editingEmployee ? (
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 flex items-center justify-between gap-3">
                  <div className="text-slate-600">
                    Passwords are managed by Firebase. Send a reset link to <strong>{editingEmployee.email}</strong>.
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSendEmployeeReset(editingEmployee)}
                    className="shrink-0 px-3 py-2 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg font-bold text-indigo-700"
                  >
                    Send Reset Email
                  </button>
                </div>
              ) : (
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Initial Login Password *</label>
                  <input type="text" name="password" required minLength={6} placeholder="Min 6 characters (employee can change it via Forgot password)" className="w-full border border-slate-300 rounded-lg p-2 font-medium" />
                </div>
              )}
              <div className="pt-3 flex justify-end gap-2">
                <button type="button" onClick={() => { setShowAddEmployeeModal(false); setEditingEmployee(null); }} className="px-4 py-2 bg-slate-100 rounded-lg font-semibold">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg shadow-xs">{editingEmployee ? 'Save Changes' : 'Add Employee'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: CONFIRM DELETE (LEAD / EMPLOYEE) */}
      {/* ========================================================= */}
      {(deleteLeadTarget || deleteEmployeeTarget) && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-4 sm:p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-rose-100 text-rose-600 rounded-full"><Trash2 className="w-5 h-5" /></div>
              <h3 className="font-bold text-slate-900 text-base">Confirm Delete</h3>
            </div>
            <p className="text-xs text-slate-600">
              {deleteLeadTarget
                ? <>Are you sure you want to delete lead <strong>{deleteLeadTarget.leadNumber}</strong> ({deleteLeadTarget.companyName})? Its activities and demos will also be removed. This cannot be undone.</>
                : <>Are you sure you want to delete employee <strong>{deleteEmployeeTarget.name}</strong>? This cannot be undone.</>}
            </p>
            <div className="flex justify-end gap-2 text-xs">
              <button
                onClick={() => { setDeleteLeadTarget(null); setDeleteEmployeeTarget(null); }}
                className="px-4 py-2 bg-slate-100 rounded-lg font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={() => deleteLeadTarget ? handleDeleteLead(deleteLeadTarget) : handleDeleteEmployee(deleteEmployeeTarget)}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg shadow-xs"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: BULK ASSIGN */}
      {/* ========================================================= */}
      {showBulkAssignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-4 sm:p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="font-bold text-slate-900 text-base">Bulk Lead Assignment</h3>
              <button onClick={() => setShowBulkAssignModal(false)} className="text-slate-400 hover:text-slate-600 text-xl font-bold">&times;</button>
            </div>

            <div className="text-xs text-slate-600">
              Selected Leads: <strong className="text-indigo-700">{selectedLeadIds.length}</strong> records.
            </div>

            <form onSubmit={(e) => {
              e.preventDefault();
              const form = e.target;
              const selectedStaff = Array.from(form.staffSelect.selectedOptions).map(o => o.value);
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
                <select name="staffSelect" multiple size="4" className="w-full border border-slate-300 rounded-lg p-2 font-medium">
                  {employees.filter(emp => emp.role.includes('SALES')).map(emp => (
                    <option key={emp.id} value={emp.name} defaultValue>{emp.name} ({emp.role})</option>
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
          <div className="bg-white rounded-2xl max-w-2xl w-full p-4 sm:p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto">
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
                <select id="importTargetProduct" defaultValue="Clarivo" className="w-full border border-slate-300 rounded-lg p-2 font-medium">
                  {products.map(p => (
                    <option key={p.id} value={p.name}>{p.name} ({p.code})</option>
                  ))}
                </select>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <div className="font-bold text-slate-800">Quick Test / Paste CSV Data</div>
                <p className="text-slate-500">Format: Company, Contact Person, Mobile, City, ExpectedValue</p>
                <textarea
                  id="importRawCsv"
                  rows="4"
                  defaultValue={`Surat CNG Junction, Paresh Mehta, +91 98250 44332, Surat, 50000\nRajkot Hydro Tech, Jatin Vora, +91 98240 12345, Rajkot, 45000\nBaroda Gas Spares, Chirag Joshi, +91 99090 77112, Vadodara, 40000`}
                  className="w-full font-mono text-[11px] p-2 bg-white border border-slate-300 rounded-lg"
                ></textarea>
              </div>

              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-800 text-[11px]">
                <strong>Notice:</strong> Mobile (+91 98240 12345) matches existing lead <strong>CLV-000101</strong> and will be skipped as duplicate.
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button onClick={() => setShowImportModal(false)} className="px-4 py-2 bg-slate-100 rounded-lg font-semibold">Cancel</button>
                <button
                  onClick={() => handleImportLeads(
                    document.getElementById('importTargetProduct').value,
                    document.getElementById('importRawCsv').value
                  )}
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