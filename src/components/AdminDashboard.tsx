/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShieldAlert,
  Users,
  FileText,
  DollarSign,
  Activity,
  Check,
  X,
  TrendingUp,
  Sliders,
  ChevronRight,
  Eye,
  LogOut,
  Map,
  Layers,
  Edit2,
  Trash,
  Plus,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from 'recharts';
import { Country, VisaType, Application, Document, Payment, AuditLog, User } from '../types.js';

interface AdminDashboardProps {
  token: string;
  user: any;
  countries: Country[];
  visaTypes: VisaType[];
  onLogout: () => void;
  onRefreshMasterData: () => void;
}

export default function AdminDashboard({
  token,
  user,
  countries,
  visaTypes,
  onLogout,
  onRefreshMasterData,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'applications' | 'categories' | 'customers' | 'audits'>('overview');

  const [stats, setStats] = useState<any>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [customers, setCustomers] = useState<User[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(false);

  // Application modification states
  const [activeAppForReview, setActiveAppForReview] = useState<Application | null>(null);
  const [reviewStatus, setReviewStatus] = useState<string>('');
  const [reviewerNotes, setReviewerNotes] = useState<string>('');

  // Pricing configuration states
  const [pricingVisaId, setPricingVisaId] = useState<string>('');
  const [newPrice, setNewPrice] = useState<string>('');

  // Country creation states
  const [showAddCountry, setShowAddCountry] = useState(false);
  const [countryName, setCountryName] = useState('');
  const [countryCode, setCountryCode] = useState('');
  const [countryContinent, setCountryContinent] = useState('Asia');
  const [countryIsPopular, setCountryIsPopular] = useState(true);

  // Visa type creation states
  const [showAddVisa, setShowAddVisa] = useState(false);
  const [visaCountryId, setVisaCountryId] = useState('');
  const [visaName, setVisaName] = useState('');
  const [visaDesc, setVisaDesc] = useState('');
  const [visaDuration, setVisaDuration] = useState('30 Days');
  const [visaEntry, setVisaEntry] = useState<'Single Entry' | 'Multiple Entry'>('Single Entry');
  const [visaTime, setVisaTime] = useState('3 Business Days');
  const [visaPrice, setVisaPrice] = useState('');
  const [visaReqs, setVisaReqs] = useState('');

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [statsRes, appRes, docRes, payRes, custRes, auditRes] = await Promise.all([
        fetch('/api/admin/stats', { headers }),
        fetch('/api/applications', { headers }),
        fetch('/api/documents', { headers }),
        fetch('/api/payments', { headers }),
        fetch('/api/admin/users', { headers }),
        fetch('/api/admin/audit-logs', { headers }),
      ]);

      if (statsRes.ok) setStats(await statsRes.json());
      if (appRes.ok) setApplications(await appRes.json());
      if (docRes.ok) setDocuments(await docRes.json());
      if (payRes.ok) setPayments(await payRes.json());
      if (custRes.ok) setCustomers(await custRes.json());
      if (auditRes.ok) setAuditLogs(await auditRes.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, [activeTab]);

  // Update application status
  const handleUpdateAppStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAppForReview) return;

    try {
      const res = await fetch(`/api/applications/${activeAppForReview.id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          status: reviewStatus,
          reviewerNotes,
        }),
      });

      if (res.ok) {
        alert('Application status successfully updated!');
        setActiveAppForReview(null);
        fetchAdminData();
      } else {
        const d = await res.json();
        alert(d.error || 'Failed to update application');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Update Document state (Accept or Reject)
  const handleVerifyDocument = async (docId: string, status: 'verified' | 'rejected') => {
    try {
      const res = await fetch(`/api/documents/${docId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        alert(`Document marked as ${status}`);
        fetchAdminData();
      } else {
        const d = await res.json();
        alert(d.error || 'Failed to audit document');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Manage pricing
  const handleUpdatePricing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pricingVisaId || !newPrice) return;

    try {
      const res = await fetch(`/api/visa-types/${pricingVisaId}/price`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ price: newPrice }),
      });

      if (res.ok) {
        alert('Pricing successfully modified!');
        setPricingVisaId('');
        setNewPrice('');
        onRefreshMasterData();
        fetchAdminData();
      } else {
        const d = await res.json();
        alert(d.error || 'Failed to modify price');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Add country
  const handleCreateCountry = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/countries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: countryName,
          code: countryCode,
          continent: countryContinent,
          isPopular: countryIsPopular,
        }),
      });

      if (res.ok) {
        alert('Destination country successfully added!');
        setShowAddCountry(false);
        setCountryName('');
        setCountryCode('');
        onRefreshMasterData();
        fetchAdminData();
      } else {
        const d = await res.json();
        alert(d.error || 'Failed to create country');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Add visa category
  const handleCreateVisaType = async (e: React.FormEvent) => {
    e.preventDefault();
    const requirementsArr = visaReqs.split('\n').filter((l) => l.trim() !== '');

    try {
      const res = await fetch('/api/visa-types', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          countryId: visaCountryId,
          name: visaName,
          description: visaDesc,
          duration: visaDuration,
          entryType: visaEntry,
          processingTime: visaTime,
          price: visaPrice,
          requirements: requirementsArr,
        }),
      });

      if (res.ok) {
        alert('Visa category successfully created!');
        setShowAddVisa(false);
        setVisaCountryId('');
        setVisaName('');
        setVisaDesc('');
        setVisaPrice('');
        setVisaReqs('');
        onRefreshMasterData();
        fetchAdminData();
      } else {
        const d = await res.json();
        alert(d.error || 'Failed to create visa category');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Format Recharts chart data
  const chartData = stats?.revenueByCountry
    ? Object.keys(stats.revenueByCountry).map((country) => ({
        name: country,
        revenue: stats.revenueByCountry[country],
      }))
    : [];

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'Approved':
      case 'Completed':
        return 'bg-emerald-50 border-emerald-100 text-emerald-700';
      case 'Rejected':
        return 'bg-red-50 border-red-100 text-red-700';
      case 'Submitted':
        return 'bg-blue-50 border-blue-100 text-blue-700';
      case 'Under Review':
      case 'Processing':
        return 'bg-yellow-50 border-yellow-100 text-yellow-800';
      default:
        return 'bg-slate-50 border-slate-100 text-slate-700';
    }
  };

  const COLORS = ['#2563eb', '#4f46e5', '#6366f1', '#818cf8', '#a5b4fc'];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row pb-20 md:pb-0">
      {/* Mobile Top Header */}
      <header className="md:hidden sticky top-0 z-40 flex items-center justify-between bg-slate-900 text-white px-4 py-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-md shadow-indigo-500/10">
            <ShieldAlert className="h-4.5 w-4.5" />
          </div>
          <div>
            <span className="font-display text-xs font-bold tracking-wide block leading-none">Admin Portal</span>
            <span className="text-[9px] text-indigo-400 font-semibold tracking-wider uppercase mt-1 block animate-pulse">Live Dashboard</span>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="rounded-lg p-1.5 hover:bg-slate-800/60 text-slate-400 hover:text-white transition-colors"
          title="Sign Out"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </header>

      {/* Desktop Sidebar navigation */}
      <aside className="hidden md:flex w-full md:w-64 bg-slate-900 text-white shrink-0 flex-col border-r border-slate-800">
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-md shadow-indigo-500/10">
              <ShieldAlert className="h-4.5 w-4.5" />
            </div>
            <span className="font-display text-sm font-bold tracking-wide">Admin Portal</span>
          </div>
          <span className="rounded-full bg-indigo-600/20 border border-indigo-600/30 px-2 py-0.5 text-[10px] font-semibold text-indigo-400 animate-pulse">
            Live
          </span>
        </div>

        {/* User Card */}
        <div className="px-6 py-5 border-b border-slate-800/60 bg-slate-950/20">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-850 text-sm font-bold text-indigo-400 border border-slate-700">
              A
            </div>
            <div className="overflow-hidden">
              <h4 className="font-semibold text-xs text-white truncate leading-tight">{user.name}</h4>
              <span className="text-[10px] text-slate-500 truncate block mt-0.5">Console Administrator</span>
            </div>
          </div>
        </div>

        {/* Navigation items */}
        <nav className="flex-1 p-4 space-y-1">
          <button
            onClick={() => setActiveTab('overview')}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'overview' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:bg-slate-800/40 hover:text-white'
            }`}
          >
            <TrendingUp className="h-4 w-4" />
            <span>Stats</span>
          </button>
          <button
            onClick={() => setActiveTab('applications')}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'applications' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:bg-slate-800/40 hover:text-white'
            }`}
          >
            <FileText className="h-4 w-4" />
            <span>Reviews</span>
          </button>
          <button
            onClick={() => setActiveTab('categories')}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'categories' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:bg-slate-800/40 hover:text-white'
            }`}
          >
            <Layers className="h-4 w-4" />
            <span>Pricing & Corridors</span>
          </button>
          <button
            onClick={() => setActiveTab('customers')}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'customers' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:bg-slate-800/40 hover:text-white'
            }`}
          >
            <Users className="h-4 w-4" />
            <span>Customers</span>
          </button>
          <button
            onClick={() => setActiveTab('audits')}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'audits' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:bg-slate-800/40 hover:text-white'
            }`}
          >
            <Activity className="h-4 w-4" />
            <span>Audit Logs</span>
          </button>
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:bg-slate-800/40 hover:text-white transition-colors"
          >
            <LogOut className="h-4 w-4 text-slate-500" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Tab Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-slate-900/95 backdrop-blur-md border-t border-slate-800/80 flex items-center justify-around py-1.5 px-1.5 text-white shadow-[0_-4px_16px_rgba(0,0,0,0.2)] pb-safe">
        <button
          onClick={() => setActiveTab('overview')}
          className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-lg text-[9px] font-medium transition-colors ${
            activeTab === 'overview' ? 'text-indigo-500 font-semibold' : 'text-slate-400'
          }`}
        >
          <TrendingUp className="h-5 w-5" />
          <span>Stats</span>
        </button>
        <button
          onClick={() => setActiveTab('applications')}
          className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-lg text-[9px] font-medium transition-colors ${
            activeTab === 'applications' ? 'text-indigo-500 font-semibold' : 'text-slate-400'
          }`}
        >
          <FileText className="h-5 w-5" />
          <span>Reviews</span>
        </button>
        <button
          onClick={() => setActiveTab('categories')}
          className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-lg text-[9px] font-medium transition-colors ${
            activeTab === 'categories' ? 'text-indigo-500 font-semibold' : 'text-slate-400'
          }`}
        >
          <Layers className="h-5 w-5" />
          <span>Pricing</span>
        </button>
        <button
          onClick={() => setActiveTab('customers')}
          className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-lg text-[9px] font-medium transition-colors ${
            activeTab === 'customers' ? 'text-indigo-500 font-semibold' : 'text-slate-400'
          }`}
        >
          <Users className="h-5 w-5" />
          <span>Users</span>
        </button>
        <button
          onClick={() => setActiveTab('audits')}
          className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-lg text-[9px] font-medium transition-colors ${
            activeTab === 'audits' ? 'text-indigo-500 font-semibold' : 'text-slate-400'
          }`}
        >
          <Activity className="h-5 w-5" />
          <span>Audits</span>
        </button>
      </nav>

      {/* Main Panel Content */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-8 md:p-12 pb-24 md:pb-12">
        <AnimatePresence mode="wait">
          {/* Overview Tab */}
          {activeTab === 'overview' && stats && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              <div>
                <h1 className="font-display text-3xl font-bold text-slate-800 font-display">Operational Performance</h1>
                <p className="text-slate-500 text-xs mt-1">Real-time stats tracking, application flow analysis, and revenue breakdowns.</p>
              </div>

              {/* Stats Card Row */}
              <div className="grid sm:grid-cols-4 gap-6">
                <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm flex items-center gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <FileText className="h-5.5 w-5.5" />
                  </div>
                  <div>
                    <span className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Total Filings</span>
                    <span className="font-display text-2xl font-bold text-slate-800 mt-0.5">{stats.totalApplications}</span>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm flex items-center gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-yellow-50 text-yellow-600">
                    <Activity className="h-5.5 w-5.5" />
                  </div>
                  <div>
                    <span className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Pending Reviews</span>
                    <span className="font-display text-2xl font-bold text-slate-800 mt-0.5">{stats.pendingReviews}</span>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm flex items-center gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <Check className="h-5.5 w-5.5" />
                  </div>
                  <div>
                    <span className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Approved Visas</span>
                    <span className="font-display text-2xl font-bold text-slate-800 mt-0.5">{stats.approvedApplications}</span>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm flex items-center gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <DollarSign className="h-5.5 w-5.5" />
                  </div>
                  <div>
                    <span className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Gross Income</span>
                    <span className="font-display text-2xl font-bold text-slate-800 mt-0.5">${stats.totalRevenue}</span>
                  </div>
                </div>
              </div>

              {/* Chart Block */}
              <div className="grid lg:grid-cols-3 gap-8">
                {/* Revenue Chart */}
                <div className="lg:col-span-2 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                  <h3 className="font-display text-base font-bold text-slate-800 mb-6">Gross Income by Destination Corridor</h3>
                  {chartData.length === 0 ? (
                    <p className="py-20 text-center text-xs text-slate-400">No payment data available to generate charts.</p>
                  ) : (
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis dataKey="name" fontSize={10} tickLine={false} axisLine={false} tick={{ fill: '#64748b' }} />
                          <YAxis fontSize={10} tickLine={false} axisLine={false} tick={{ fill: '#64748b' }} />
                          <Tooltip
                            contentStyle={{ background: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '11px' }}
                            cursor={{ fill: '#f8fafc' }}
                          />
                          <Bar dataKey="revenue" radius={[6, 6, 0, 0]}>
                            {chartData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </div>

                {/* Platform Summary Audit Logs card */}
                <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                  <h3 className="font-display text-base font-bold text-slate-800 mb-4">Security Integrity Stats</h3>
                  <div className="space-y-4 pt-2 text-xs">
                    <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                      <span className="text-slate-400">Total Registered Customers</span>
                      <span className="font-bold text-slate-800">{customers.length}</span>
                    </div>
                    <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                      <span className="text-slate-400">Audit Logs Captured</span>
                      <span className="font-bold text-slate-800">{auditLogs.length}</span>
                    </div>
                    <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                      <span className="text-slate-400">Active Document Scans</span>
                      <span className="font-bold text-slate-800">{documents.length}</span>
                    </div>
                    <div className="flex justify-between items-center pb-1">
                      <span className="text-slate-400">Completed Payments</span>
                      <span className="font-bold text-emerald-600">{payments.filter((p) => p.status === 'succeeded').length}</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Applications Review Tab */}
          {activeTab === 'applications' && (
            <motion.div
              key="applications"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              <div>
                <h1 className="font-display text-3xl font-bold text-slate-800">Application Review Desk</h1>
                <p className="text-slate-500 text-xs mt-1">Audit submitted passports, biometrics, and update filing pipeline statuses.</p>
              </div>

              {/* Main review sub-layout: Split: Left application list, Right document checking */}
              <div className="grid lg:grid-cols-3 gap-8">
                {/* filings list */}
                <div className="lg:col-span-2 space-y-4">
                  <div className="rounded-2xl border border-slate-100 bg-white shadow-sm overflow-hidden">
                    <div className="p-5 border-b border-slate-100">
                      <h3 className="font-display text-base font-bold text-slate-800">Sovereign Filings List</h3>
                    </div>

                    {applications.length === 0 ? (
                      <p className="py-16 text-center text-xs text-slate-400">No applications registered on the platform yet.</p>
                    ) : (
                      <div className="divide-y divide-slate-100 text-xs">
                        {applications.map((app) => (
                          <div key={app.id} className="p-5 hover:bg-slate-50/40 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <h4 className="font-bold text-xs text-slate-800">{app.userName} ({app.userEmail})</h4>
                                <span className="text-slate-300">•</span>
                                <span className="font-mono text-[10px] text-slate-400">ID: {app.id}</span>
                              </div>
                              <p className="text-slate-500 text-xs">
                                Destination: <strong>{app.destinationCountry}</strong> — {app.visaType}
                              </p>
                              <div className="flex items-center gap-3 text-[10px] text-slate-400 pt-1">
                                <span>Passport: <span className="font-mono">{app.formData.passportNumber}</span></span>
                                <span>•</span>
                                <span>Files uploaded: {app.documentIds.length}</span>
                              </div>
                            </div>

                            <div className="flex items-center gap-3">
                              <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${getStatusStyle(app.status)}`}>
                                {app.status}
                              </span>
                              <button
                                onClick={() => {
                                  setActiveAppForReview(app);
                                  setReviewStatus(app.status);
                                  setReviewerNotes(app.reviewerNotes || '');
                                }}
                                className="inline-flex h-8 px-3 items-center justify-center rounded-xl bg-indigo-50 hover:bg-indigo-600 hover:text-white text-indigo-600 text-[11px] font-bold transition-all"
                              >
                                Review application
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Documents verifying checks desk */}
                <div className="space-y-6">
                  <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                    <h3 className="font-display text-base font-bold text-slate-800 mb-4">Biometrics Verification Desk</h3>
                    {documents.filter((d) => d.status === 'pending').length === 0 ? (
                      <p className="py-8 text-center text-xs text-slate-400">No documents waiting for verification audit.</p>
                    ) : (
                      <div className="space-y-4 max-h-[400px] overflow-y-auto pr-1">
                        {documents
                          .filter((d) => d.status === 'pending')
                          .map((doc) => (
                            <div key={doc.id} className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 space-y-3 text-xs">
                              <div>
                                <div className="flex justify-between items-center">
                                  <span className="font-bold text-slate-800 truncate max-w-[150px]" title={doc.name}>{doc.name}</span>
                                  <span className="text-[10px] font-mono text-slate-400">ID: {doc.id}</span>
                                </div>
                                <span className="text-[9px] uppercase tracking-wider font-semibold text-slate-400 block mt-1">Type: {doc.type}</span>
                                <span className="text-[9px] text-slate-500 block">Associated App: <strong className="font-mono">{doc.applicationId}</strong></span>
                              </div>

                              <div className="flex items-center gap-2 pt-1">
                                <a
                                  href={doc.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="flex-1 text-center rounded-lg border border-slate-200 py-1.5 font-semibold text-[10px] text-slate-600 hover:bg-white"
                                >
                                  View document
                                </a>
                                <button
                                  onClick={() => handleVerifyDocument(doc.id, 'verified')}
                                  className="rounded-lg bg-emerald-600 hover:bg-emerald-700 p-1.5 text-white"
                                  title="Approve File"
                                >
                                  <Check className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  onClick={() => handleVerifyDocument(doc.id, 'rejected')}
                                  className="rounded-lg bg-red-600 hover:bg-red-700 p-1.5 text-white"
                                  title="Reject File"
                                >
                                  <X className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Manage pricing & corridors Tab */}
          {activeTab === 'categories' && (
            <motion.div
              key="categories"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6 md:space-y-8"
            >
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-800">Visa Pricing & Countries</h1>
                  <p className="text-slate-500 text-xs mt-1">Configure entry fee pricing, add destination countries, or add visa corridors.</p>
                </div>
                <div className="flex flex-wrap gap-2 w-full md:w-auto">
                  <button
                    onClick={() => setShowAddCountry(true)}
                    className="flex-1 md:flex-none inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 active:scale-98 transition-all"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Country</span>
                  </button>
                  <button
                    onClick={() => {
                      if (countries.length === 0) {
                        alert('Please add a country first before defining a visa category.');
                        return;
                      }
                      setVisaCountryId(countries[0].id);
                      setShowAddVisa(true);
                    }}
                    className="flex-1 md:flex-none inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 px-4 py-2 text-xs font-semibold text-white shadow-md active:scale-98 transition-all"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Create Visa Type</span>
                  </button>
                </div>
              </div>

              {/* Main Pricing management list */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
                {/* Pricing modifying form & Active categories list */}
                <div className={`${pricingVisaId ? 'lg:col-span-2' : 'lg:col-span-3'} space-y-6`}>
                  <div className="rounded-2xl border border-slate-100 bg-white p-4 sm:p-6 shadow-sm">
                    <h3 className="font-display text-base font-bold text-slate-800 mb-4">Pricing Control Sheet</h3>
                    <div className="divide-y divide-slate-100 text-xs text-slate-600">
                      {visaTypes.map((visa) => {
                        const country = countries.find((c) => c.id === visa.countryId);
                        return (
                          <div key={visa.id} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                                <span className="font-semibold text-slate-850 text-sm">{visa.name}</span>
                                <span className="text-slate-300 hidden sm:inline">•</span>
                                <span className="inline-flex items-center rounded bg-slate-50 border border-slate-200/60 px-2 py-0.5 text-[10px] font-medium text-slate-600 sm:bg-transparent sm:border-0 sm:p-0 sm:text-slate-500">{country?.name || 'Unknown Country'}</span>
                              </div>
                              <p className="text-slate-400 mt-1 text-[11px] leading-relaxed break-words sm:truncate max-w-none sm:max-w-md md:max-w-lg">{visa.description}</p>
                            </div>

                            <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 border-t border-slate-100/50 sm:border-0 pt-2.5 sm:pt-0 w-full sm:w-auto">
                              <span className="font-bold text-slate-900 text-sm font-mono">${visa.price} USD</span>
                              <button
                                onClick={() => {
                                  setPricingVisaId(visa.id);
                                  setNewPrice(visa.price.toString());
                                }}
                                className="rounded-lg p-1.5 bg-slate-50 hover:bg-indigo-50 border border-slate-200/50 sm:border-0 text-slate-400 hover:text-indigo-600 transition-colors sm:bg-transparent"
                                title="Adjust Pricing"
                              >
                                <Sliders className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Pricing side portal */}
                {pricingVisaId && (
                  <div className="space-y-6">
                    <form onSubmit={handleUpdatePricing} className="rounded-2xl border border-indigo-100 bg-indigo-50/20 p-4 sm:p-6 shadow-sm space-y-4 animate-fade-in">
                      <h4 className="font-display text-sm font-bold text-indigo-900">Modify Corridor Pricing</h4>
                      <div>
                        <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Visa ID (Selected)</label>
                        <input disabled type="text" value={pricingVisaId} className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-400 font-mono outline-none" />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">New Pricing ($ USD)</label>
                        <input
                          required
                          type="number"
                          placeholder="e.g. 55"
                          value={newPrice}
                          onChange={(e) => setNewPrice(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 transition-all font-mono"
                        />
                      </div>
                      <div className="flex gap-2 justify-end pt-2">
                        <button
                          type="button"
                          onClick={() => setPricingVisaId('')}
                          className="rounded-lg bg-white border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
                        >
                          Cancel
                        </button>
                        <button type="submit" className="rounded-lg bg-indigo-600 hover:bg-indigo-700 px-4 py-2 text-xs font-semibold text-white shadow-sm">
                          Settle Price
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Customers Tab */}
          {activeTab === 'customers' && (
            <motion.div
              key="customers"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-800">Platform Users</h1>
                <p className="text-slate-500 text-xs mt-1">Review accounts registered on E-Visa Platform.</p>
              </div>

              <div className="rounded-2xl border border-slate-100 bg-white shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[700px]">
                    <thead>
                      <tr className="bg-slate-50/50 border-b border-slate-100 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                        <th className="p-4 pl-6">Customer Info</th>
                        <th className="p-4">Email Address</th>
                        <th className="p-4">User ID</th>
                        <th className="p-4">Registered Date</th>
                        <th className="p-4 pr-6 text-right">Access Role</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
                      {customers.map((c) => (
                        <tr key={c.id} className="hover:bg-slate-50/20">
                          <td className="p-4 pl-6 font-semibold text-slate-850">{c.name}</td>
                          <td className="p-4">{c.email}</td>
                          <td className="p-4 font-mono text-slate-400">{c.id}</td>
                          <td className="p-4">{new Date(c.createdAt).toLocaleDateString()}</td>
                          <td className="p-4 pr-6 text-right font-semibold uppercase tracking-wider text-[10px]">
                            <span className={`px-2 py-0.5 rounded-full border ${c.role === 'admin' ? 'bg-indigo-50 border-indigo-100 text-indigo-700 font-bold' : 'bg-slate-50 border-slate-100 text-slate-500'}`}>
                              {c.role}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

          {/* Audit Trail & Logs Tab */}
          {activeTab === 'audits' && (
            <motion.div
              key="audits"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-800">Platform Activity Audit Log</h1>
                <p className="text-slate-500 text-xs mt-1">Immutable record of logins, registration, document uploads, and payment transactions.</p>
              </div>

              <div className="rounded-2xl border border-slate-100 bg-white shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[700px]">
                    <thead>
                      <tr className="bg-slate-50/50 border-b border-slate-100 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                        <th className="p-4 pl-6">Logged Event</th>
                        <th className="p-4">Executed By (Email)</th>
                        <th className="p-4">Details Summary</th>
                        <th className="p-4 pr-6 text-right">Timestamp</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
                      {auditLogs.map((log) => (
                        <tr key={log.id} className="hover:bg-slate-50/20">
                          <td className="p-4 pl-6 font-semibold text-slate-800">
                            <span className="rounded bg-slate-100 border px-1.5 py-0.5 font-mono text-[10px] text-slate-600 uppercase">
                              {log.action}
                            </span>
                          </td>
                          <td className="p-4 font-mono text-slate-500">{log.userEmail}</td>
                          <td className="p-4 text-slate-500 max-w-sm truncate" title={log.details}>{log.details}</td>
                          <td className="p-4 pr-6 text-right text-slate-400 font-mono text-[11px]">{new Date(log.createdAt).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Detailed Application status editing portal overlay */}
        <AnimatePresence>
          {activeAppForReview && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setActiveAppForReview(null)} />
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="relative w-full max-w-md overflow-hidden rounded-2xl border border-slate-100 bg-white p-8 shadow-2xl space-y-6"
              >
                <div className="border-b border-slate-100 pb-4">
                  <h3 className="font-display text-lg font-bold text-slate-800">Review Application {activeAppForReview.id}</h3>
                  <span className="text-[10px] text-slate-400 font-semibold font-mono block mt-1">{activeAppForReview.userName} ({activeAppForReview.userEmail})</span>
                </div>

                <form onSubmit={handleUpdateAppStatus} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Corridor State Status</label>
                    <select
                      value={reviewStatus}
                      onChange={(e) => setReviewStatus(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 transition-all font-semibold"
                    >
                      <option value="Submitted">Submitted</option>
                      <option value="Under Review">Under Review</option>
                      <option value="Processing">Processing</option>
                      <option value="Approved">Approved</option>
                      <option value="Rejected">Rejected</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Reviewer Feedback & Notes</label>
                    <textarea
                      rows={3}
                      value={reviewerNotes}
                      onChange={(e) => setReviewerNotes(e.target.value)}
                      placeholder="e.g. Passport scan verified. Visa granted successfully for 90 days."
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 transition-all"
                    ></textarea>
                  </div>

                  <div className="pt-4 flex justify-end gap-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setActiveAppForReview(null)}
                      className="rounded-lg bg-slate-100 hover:bg-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
                    >
                      Cancel
                    </button>
                    <button type="submit" className="rounded-lg bg-indigo-600 hover:bg-indigo-700 px-4 py-2 text-xs font-semibold text-white shadow-sm">
                      Settle Status Change
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Create Country Modal */}
        <AnimatePresence>
          {showAddCountry && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowAddCountry(false)} />
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="relative w-full max-w-md overflow-hidden rounded-2xl border border-slate-100 bg-white p-8 shadow-2xl space-y-4 animate-fade-in"
              >
                <h3 className="font-display text-lg font-bold text-slate-800">Add Destination Country</h3>
                <form onSubmit={handleCreateCountry} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1">Country Name</label>
                    <input required type="text" placeholder="e.g. Canada" value={countryName} onChange={(e) => setCountryName(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs outline-none focus:border-indigo-500" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1">ISO Code</label>
                    <input required type="text" maxLength={2} placeholder="e.g. CA" value={countryCode} onChange={(e) => setCountryCode(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs outline-none focus:border-indigo-500 font-mono" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1">Continent</label>
                    <select value={countryContinent} onChange={(e) => setCountryContinent(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs outline-none focus:border-indigo-500">
                      <option>Asia</option>
                      <option>Europe</option>
                      <option>Oceania</option>
                      <option>North America</option>
                      <option>South America</option>
                      <option>Africa</option>
                      <option>Middle East</option>
                    </select>
                  </div>
                  <div className="flex gap-2 justify-end pt-2">
                    <button type="button" onClick={() => setShowAddCountry(false)} className="rounded-lg bg-slate-100 px-4 py-2 font-semibold">Cancel</button>
                    <button type="submit" className="rounded-lg bg-indigo-600 text-white px-4 py-2 font-semibold">Settle Country</button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Create Visa Type Modal */}
        <AnimatePresence>
          {showAddVisa && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowAddVisa(false)} />
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-slate-100 bg-white p-8 shadow-2xl space-y-4 animate-fade-in"
              >
                <h3 className="font-display text-lg font-bold text-slate-800">Create Visa Type</h3>
                <form onSubmit={handleCreateVisaType} className="space-y-4 text-xs">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1">Country</label>
                      <select value={visaCountryId} onChange={(e) => setVisaCountryId(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs outline-none">
                        {countries.map((c) => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1">Visa Name</label>
                      <input required type="text" placeholder="e.g. Tourist eVisa" value={visaName} onChange={(e) => setVisaName(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs outline-none" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1">Description</label>
                    <textarea required rows={2} placeholder="Brief summary of stay purpose" value={visaDesc} onChange={(e) => setVisaDesc(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs outline-none" />
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1">Duration</label>
                      <input required type="text" placeholder="e.g. 90 Days" value={visaDuration} onChange={(e) => setVisaDuration(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs outline-none" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1">Entry</label>
                      <select value={visaEntry} onChange={(e) => setVisaEntry(e.target.value as any)} className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs outline-none">
                        <option>Single Entry</option>
                        <option>Multiple Entry</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1">Price ($ USD)</label>
                      <input required type="number" placeholder="30" value={visaPrice} onChange={(e) => setVisaPrice(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs outline-none font-mono" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1">Requirements (one per line)</label>
                    <textarea required rows={3} placeholder="Passport copy&#10;Color Photo&#10;Bank statement" value={visaReqs} onChange={(e) => setVisaReqs(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs outline-none" />
                  </div>

                  <div className="flex gap-2 justify-end pt-2">
                    <button type="button" onClick={() => setShowAddVisa(false)} className="rounded-lg bg-slate-100 px-4 py-2 font-semibold">Cancel</button>
                    <button type="submit" className="rounded-lg bg-indigo-600 text-white px-4 py-2 font-semibold">Create Visa</button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
