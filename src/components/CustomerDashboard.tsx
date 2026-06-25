/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Globe,
  Plus,
  Compass,
  FileText,
  CreditCard,
  User,
  LogOut,
  ChevronRight,
  ArrowLeft,
  Calendar,
  CheckCircle,
  AlertCircle,
  Clock,
  Upload,
  Info,
  Download,
  Bell,
  Eye,
} from 'lucide-react';
import { Country, VisaType, Application, Document, Payment, Notification } from '../types.js';

interface CustomerDashboardProps {
  token: string;
  user: any;
  countries: Country[];
  visaTypes: VisaType[];
  onLogout: () => void;
  onNewNotification: (title: string, message: string) => void;
}

export default function CustomerDashboard({
  token,
  user,
  countries,
  visaTypes,
  onLogout,
  onNewNotification,
}: CustomerDashboardProps) {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'apply' | 'documents' | 'payments' | 'profile'>('dashboard');
  const [applications, setApplications] = useState<Application[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);

  // Apply Wizard State
  const [applyStep, setApplyStep] = useState(1);
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);
  const [selectedVisa, setSelectedVisa] = useState<VisaType | null>(null);
  const [formData, setFormData] = useState({
    passportNumber: '',
    passportIssueDate: '',
    passportExpiryDate: '',
    nationality: '',
    gender: 'Male',
    dateOfBirth: '',
    occupation: '',
    intendedArrivalDate: '',
    intendedDurationDays: '30',
    addressInCountry: '',
    phone: '',
  });

  // Document upload state
  const [uploadProgress, setUploadProgress] = useState<Record<string, string>>({}); // filetype -> status
  const [uploadedFiles, setUploadedFiles] = useState<Record<string, string>>({}); // filetype -> documentId

  // Payment State
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [paymentError, setPaymentError] = useState('');
  const [activeAppForPayment, setActiveAppForPayment] = useState<Application | null>(null);

  // Selected Application for detailed tracking overlay
  const [selectedAppDetail, setSelectedAppDetail] = useState<Application | null>(null);

  // Fetch customer specific data
  const fetchData = async () => {
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [appRes, docRes, payRes, notifRes] = await Promise.all([
        fetch('/api/applications', { headers }),
        fetch('/api/documents', { headers }),
        fetch('/api/payments', { headers }),
        fetch('/api/notifications', { headers }),
      ]);

      if (appRes.ok) setApplications(await appRes.json());
      if (docRes.ok) setDocuments(await docRes.json());
      if (payRes.ok) setPayments(await payRes.json());
      if (notifRes.ok) setNotifications(await notifRes.json());
    } catch (err) {
      console.error('Failed to reload dashboard data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const handleMarkNotificationsRead = async () => {
    try {
      await fetch('/api/notifications/read-all', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      // Refresh local
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch (err) {
      console.error(err);
    }
  };

  // Profile update state
  const [profileName, setProfileName] = useState(user.name);
  const [profilePassword, setProfilePassword] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSuccess('');
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: profileName,
          ...(profilePassword ? { password: profilePassword } : {}),
        }),
      });
      if (res.ok) {
        setProfileSuccess('Profile updated successfully!');
        setProfilePassword('');
      } else {
        const d = await res.json();
        alert(d.error || 'Failed to update profile');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Document base64 uploader helper
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, fileType: string, applicationId: string) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadProgress((prev) => ({ ...prev, [fileType]: 'uploading' }));

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      try {
        const base64Data = reader.result as string;
        const res = await fetch('/api/documents/upload', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: file.name,
            type: fileType,
            size: `${(file.size / 1024).toFixed(1)} KB`,
            applicationId,
            fileBase64: base64Data,
          }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Upload failed');

        setUploadedFiles((prev) => ({ ...prev, [fileType]: data.id }));
        setUploadProgress((prev) => ({ ...prev, [fileType]: 'completed' }));
        onNewNotification('Document Uploaded', `Your ${fileType} document has been uploaded for verification.`);
      } catch (err: any) {
        alert(err.message || 'Failed to upload document');
        setUploadProgress((prev) => ({ ...prev, [fileType]: 'failed' }));
      }
    };
  };

  // Automated Quick Demo Doc Loader (Outstanding UX!)
  const loadDemoFile = async (fileType: string, applicationId: string) => {
    setUploadProgress((prev) => ({ ...prev, [fileType]: 'uploading' }));
    try {
      // Use standard highly-compressed base64 pixel image
      const mockBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
      const res = await fetch('/api/documents/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: `demo_passport_scan_${fileType}.png`,
          type: fileType,
          size: '12.4 KB',
          applicationId,
          fileBase64: mockBase64,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setUploadedFiles((prev) => ({ ...prev, [fileType]: data.id }));
      setUploadProgress((prev) => ({ ...prev, [fileType]: 'completed' }));
    } catch (err) {
      setUploadProgress((prev) => ({ ...prev, [fileType]: 'failed' }));
    }
  };

  // Submit Wizard Application & Open Stripe Portal
  const handleCreateApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCountry || !selectedVisa) return;

    try {
      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          destinationCountry: selectedCountry.name,
          visaType: selectedVisa.name,
          price: selectedVisa.price,
          formData,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit application form');

      // Created application draft
      setActiveAppForPayment(data);
      setApplyStep(4); // Move to upload docs, then pay
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Process payment simulate Stripe
  const handleChargeCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAppForPayment) return;

    setPaymentLoading(true);
    setPaymentError('');

    try {
      const res = await fetch('/api/payments/charge', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          applicationId: activeAppForPayment.id,
          amount: activeAppForPayment.price,
          cardNumber,
          cardExpiry,
          cardCvc,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Payment failed');

      // Success
      setApplyStep(5); // Success celebration screen
      onNewNotification('Payment Succeeded', `Payment of $${activeAppForPayment.price} was successfully processed.`);
    } catch (err: any) {
      setPaymentError(err.message || 'Payment card declined. Try another number.');
    } finally {
      setPaymentLoading(false);
    }
  };

  // Close wizard and return to Dashboard tab
  const handleFinishWizard = () => {
    setActiveTab('dashboard');
    setApplyStep(1);
    setSelectedCountry(null);
    setSelectedVisa(null);
    setActiveAppForPayment(null);
    setCardNumber('');
    setCardExpiry('');
    setCardCvc('');
    setUploadProgress({});
    setUploadedFiles({});
    setFormData({
      passportNumber: '',
      passportIssueDate: '',
      passportExpiryDate: '',
      nationality: '',
      gender: 'Male',
      dateOfBirth: '',
      occupation: '',
      intendedArrivalDate: '',
      intendedDurationDays: '30',
      addressInCountry: '',
      phone: '',
    });
  };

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

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row pb-20 md:pb-0">
      {/* Mobile Top Header */}
      <header className="md:hidden sticky top-0 z-40 flex items-center justify-between bg-slate-900 text-white px-4 py-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white shadow-md shadow-blue-500/10">
            <Globe className="h-4.5 w-4.5" />
          </div>
          <div>
            <span className="font-display text-xs font-bold tracking-wide block leading-none">E-Visa Portal</span>
            <span className="text-[9px] text-slate-400 font-semibold tracking-wider uppercase mt-1 block">Customer</span>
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
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white shadow-md shadow-blue-500/10">
              <Globe className="h-4.5 w-4.5" />
            </div>
            <span className="font-display text-sm font-bold tracking-wide">E-Visa Portal</span>
          </div>
          <span className="rounded-full bg-blue-600/20 border border-blue-600/30 px-2 py-0.5 text-[10px] font-semibold text-blue-400">
            Customer
          </span>
        </div>

        {/* User Card */}
        <div className="px-6 py-5 border-b border-slate-800/60 bg-slate-950/20">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-800 text-sm font-bold text-blue-400 border border-slate-700">
              {user.name.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <h4 className="font-semibold text-xs text-white truncate leading-tight">{user.name}</h4>
              <span className="text-[10px] text-slate-500 truncate block mt-0.5">{user.email}</span>
            </div>
          </div>
        </div>

        {/* Navigation items */}
        <nav className="flex-1 p-4 space-y-1">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'dashboard' ? 'bg-blue-600 text-white shadow-md shadow-blue-600/10' : 'text-slate-400 hover:bg-slate-800/40 hover:text-white'
            }`}
          >
            <Compass className="h-4 w-4" />
            <span>Overview & Apply</span>
          </button>
          <button
            onClick={() => setActiveTab('documents')}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'documents' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:bg-slate-800/40 hover:text-white'
            }`}
          >
            <FileText className="h-4 w-4" />
            <span>My Documents</span>
          </button>
          <button
            onClick={() => setActiveTab('payments')}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'payments' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:bg-slate-800/40 hover:text-white'
            }`}
          >
            <CreditCard className="h-4 w-4" />
            <span>Receipts & Payments</span>
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'profile' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:bg-slate-800/40 hover:text-white'
            }`}
          >
            <User className="h-4 w-4" />
            <span>Profile Settings</span>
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
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-slate-900/95 backdrop-blur-md border-t border-slate-800/80 flex items-center justify-around py-1.5 px-2 text-white shadow-[0_-4px_16px_rgba(0,0,0,0.2)] pb-safe">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-lg text-[10px] font-medium transition-colors ${
            activeTab === 'dashboard' ? 'text-blue-500 font-semibold' : 'text-slate-400'
          }`}
        >
          <Compass className="h-5 w-5" />
          <span>Home</span>
        </button>
        <button
          onClick={() => setActiveTab('documents')}
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-lg text-[10px] font-medium transition-colors ${
            activeTab === 'documents' ? 'text-blue-500 font-semibold' : 'text-slate-400'
          }`}
        >
          <FileText className="h-5 w-5" />
          <span>Documents</span>
        </button>
        <button
          onClick={() => setActiveTab('payments')}
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-lg text-[10px] font-medium transition-colors ${
            activeTab === 'payments' ? 'text-blue-500 font-semibold' : 'text-slate-400'
          }`}
        >
          <CreditCard className="h-5 w-5" />
          <span>Receipts</span>
        </button>
        <button
          onClick={() => setActiveTab('profile')}
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-lg text-[10px] font-medium transition-colors ${
            activeTab === 'profile' ? 'text-blue-500 font-semibold' : 'text-slate-400'
          }`}
        >
          <User className="h-5 w-5" />
          <span>Profile</span>
        </button>
      </nav>

      {/* Main Content Pane */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-8 md:p-12 pb-24 md:pb-12">
        <AnimatePresence mode="wait">
          {/* Dashboard / Overview Tab */}
          {activeTab === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              {/* Header block */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h1 className="font-display text-3xl font-bold text-slate-800">Customer Command</h1>
                  <p className="text-slate-500 text-xs mt-1">Settle fees, track active reviews, or submit a fresh visa application.</p>
                </div>
                <button
                  onClick={() => {
                    setActiveTab('apply');
                    setApplyStep(1);
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-blue-500/10 hover:shadow-blue-500/20 transition-all active:scale-98"
                >
                  <Plus className="h-4 w-4" />
                  <span>New Application</span>
                </button>
              </div>

              {/* Status overview cards */}
              <div className="grid sm:grid-cols-3 gap-6">
                <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm flex items-center gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <FileText className="h-5.5 w-5.5" />
                  </div>
                  <div>
                    <span className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Total Applications</span>
                    <span className="font-display text-2xl font-bold text-slate-800 mt-0.5">{applications.length}</span>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm flex items-center gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-yellow-50 text-yellow-600">
                    <Clock className="h-5.5 w-5.5" />
                  </div>
                  <div>
                    <span className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Under Active Review</span>
                    <span className="font-display text-2xl font-bold text-slate-800 mt-0.5">
                      {applications.filter((a) => ['Submitted', 'Under Review', 'Processing'].includes(a.status)).length}
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm flex items-center gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <CheckCircle className="h-5.5 w-5.5" />
                  </div>
                  <div>
                    <span className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Approved Visas</span>
                    <span className="font-display text-2xl font-bold text-slate-800 mt-0.5">
                      {applications.filter((a) => ['Approved', 'Completed'].includes(a.status)).length}
                    </span>
                  </div>
                </div>
              </div>

              {/* Grid: Left - Active application tracker list, Right - Notification inbox logs */}
              <div className="grid lg:grid-cols-3 gap-8">
                {/* Application tracker list */}
                <div className="lg:col-span-2 space-y-6">
                  <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                    <h3 className="font-display text-lg font-bold text-slate-800 mb-4">My Travel Applications</h3>

                    {applications.length === 0 ? (
                      <div className="py-12 text-center text-slate-400 space-y-3">
                        <Compass className="h-8 w-8 mx-auto stroke-1" />
                        <p className="text-xs">You haven&apos;t started any visa applications yet.</p>
                        <button
                          onClick={() => {
                            setActiveTab('apply');
                            setApplyStep(1);
                          }}
                          className="text-xs text-blue-600 font-semibold hover:underline"
                        >
                          Start your first visa now
                        </button>
                      </div>
                    ) : (
                      <div className="divide-y divide-slate-100">
                        {applications.map((app) => (
                          <div key={app.id} className="py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                            <div className="overflow-hidden">
                              <div className="flex items-center gap-2">
                                <h4 className="font-semibold text-xs text-slate-800">{app.destinationCountry}</h4>
                                <span className="text-[10px] text-slate-400">•</span>
                                <span className="text-[10px] text-slate-500 font-medium truncate">{app.visaType}</span>
                              </div>
                              <div className="flex items-center gap-2.5 mt-1.5 text-[10px] text-slate-400">
                                <span className="font-mono">ID: {app.id}</span>
                                <span>•</span>
                                <span>Submitted: {new Date(app.submittedAt).toLocaleDateString()}</span>
                              </div>
                            </div>

                            <div className="flex items-center gap-3">
                              <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${getStatusStyle(app.status)}`}>
                                {app.status}
                              </span>
                              <button
                                onClick={() => setSelectedAppDetail(app)}
                                className="rounded-lg p-1 hover:bg-slate-50 text-slate-400 hover:text-slate-600 transition-colors"
                                title="View Details"
                              >
                                <Eye className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Notifications inbox log */}
                <div className="space-y-6">
                  <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-display text-base font-bold text-slate-800 flex items-center gap-1.5">
                        <Bell className="h-4 w-4 text-slate-400" />
                        <span>Security & Alerts</span>
                      </h3>
                      {notifications.some((n) => !n.read) && (
                        <button
                          onClick={handleMarkNotificationsRead}
                          className="text-[10px] font-bold text-blue-600 hover:underline"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>

                    {notifications.length === 0 ? (
                      <p className="py-8 text-center text-xs text-slate-400">No security alerts yet.</p>
                    ) : (
                      <div className="space-y-3.5 max-h-[300px] overflow-y-auto pr-1">
                        {notifications.map((notif) => (
                          <div
                            key={notif.id}
                            className={`p-3 rounded-xl border transition-all text-xs ${
                              notif.read ? 'bg-slate-50/50 border-slate-100 text-slate-500' : 'bg-blue-50/20 border-blue-100/60 text-slate-800 font-medium shadow-sm'
                            }`}
                          >
                            <h5 className="font-semibold text-xs leading-none">{notif.title}</h5>
                            <p className="text-[10px] mt-1 leading-normal text-slate-500">{notif.message}</p>
                            <span className="block text-[9px] text-slate-400 mt-1.5 font-mono">
                              {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Apply Wizard Tab */}
          {activeTab === 'apply' && (
            <motion.div
              key="apply"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="max-w-3xl mx-auto space-y-8"
            >
              {/* Wizard Nav/Header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <button
                  onClick={handleFinishWizard}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Cancel Wizard</span>
                </button>
                <span className="text-xs font-bold text-slate-400 font-display">Step {applyStep} of 5</span>
              </div>

              {/* Step 1: Destination country */}
              {applyStep === 1 && (
                <div className="space-y-6">
                  <div className="text-center">
                    <h2 className="font-display text-2xl font-bold text-slate-800">Select Destination Country</h2>
                    <p className="text-slate-500 text-xs mt-1">Choose where you want to travel to start the localized eVisa pipeline.</p>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-6 pt-4">
                    {countries.map((c) => (
                      <button
                        key={c.id}
                        onClick={() => {
                          setSelectedCountry(c);
                          // Auto select first visa associated with country
                          const countryVisas = visaTypes.filter((v) => v.countryId === c.id);
                          if (countryVisas.length > 0) {
                            setSelectedVisa(countryVisas[0]);
                          }
                          setApplyStep(2);
                        }}
                        className="group overflow-hidden rounded-2xl border border-slate-200/80 bg-white text-left shadow-sm hover:border-blue-500 hover:shadow-md transition-all duration-300"
                      >
                        <div className="h-32 overflow-hidden relative">
                          <img src={c.imageUrl} alt={c.name} className="h-full w-full object-cover group-hover:scale-103 transition-transform duration-500" />
                          <div className="absolute inset-0 bg-slate-950/20" />
                          <span className="absolute bottom-3 left-4 font-display text-xl font-bold text-white leading-none">{c.name}</span>
                        </div>
                        <div className="p-4 flex items-center justify-between text-xs font-semibold text-slate-500">
                          <span>{c.continent} Corridor</span>
                          <span className="text-blue-600 group-hover:translate-x-0.5 transition-transform flex items-center gap-0.5">
                            Select Destination <ChevronRight className="h-4 w-4" />
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 2: Visa Category Selection */}
              {applyStep === 2 && selectedCountry && (
                <div className="space-y-6">
                  <div className="text-center">
                    <h2 className="font-display text-2xl font-bold text-slate-800">Select Visa Corridor for {selectedCountry.name}</h2>
                    <p className="text-slate-500 text-xs mt-1">Review processing estimates, pricing, and key requirements.</p>
                  </div>

                  <div className="space-y-4 pt-4">
                    {visaTypes
                      .filter((v) => v.countryId === selectedCountry.id)
                      .map((visa) => (
                        <div
                          key={visa.id}
                          className={`rounded-2xl border p-6 bg-white shadow-sm transition-all ${
                            selectedVisa?.id === visa.id ? 'border-blue-500 ring-1 ring-blue-500/20 bg-blue-50/5' : 'border-slate-200/80 hover:border-slate-300'
                          }`}
                        >
                          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                            <div>
                              <h3 className="font-display text-lg font-bold text-slate-800">{visa.name}</h3>
                              <p className="text-xs text-slate-500 mt-1 leading-relaxed max-w-xl">{visa.description}</p>
                            </div>
                            <div className="text-right shrink-0">
                              <span className="block text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Visa Fee</span>
                              <span className="text-2xl font-bold text-slate-900">${visa.price} <span className="text-xs font-normal text-slate-400">USD</span></span>
                            </div>
                          </div>

                          <div className="grid grid-cols-3 gap-4 border-y border-slate-100 py-3.5 my-4 text-xs">
                            <div>
                              <span className="block text-slate-400 text-[10px] uppercase font-semibold">Stay Duration</span>
                              <span className="font-semibold text-slate-700 mt-0.5 block">{visa.duration}</span>
                            </div>
                            <div>
                              <span className="block text-slate-400 text-[10px] uppercase font-semibold">Entry Type</span>
                              <span className="font-semibold text-slate-700 mt-0.5 block">{visa.entryType}</span>
                            </div>
                            <div>
                              <span className="block text-slate-400 text-[10px] uppercase font-semibold">Processing Estimate</span>
                              <span className="font-semibold text-slate-700 mt-0.5 block">{visa.processingTime}</span>
                            </div>
                          </div>

                          {/* Requirements */}
                          <div>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                              <Info className="h-3.5 w-3.5 text-slate-300" />
                              <span>Required Documentation</span>
                            </span>
                            <ul className="mt-2 grid sm:grid-cols-2 gap-2 text-xs text-slate-500">
                              {visa.requirements.map((req, idx) => (
                                <li key={idx} className="flex items-start gap-1.5">
                                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" />
                                  <span>{req}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="mt-6 flex justify-end">
                            <button
                              onClick={() => {
                                setSelectedVisa(visa);
                                setApplyStep(3);
                              }}
                              className="rounded-xl bg-blue-600 hover:bg-blue-700 px-5 py-2.5 text-xs font-semibold text-white shadow-md shadow-blue-500/10 transition-colors"
                            >
                              Choose this visa and continue
                            </button>
                          </div>
                        </div>
                      ))}

                    <div className="pt-2 flex justify-start">
                      <button
                        onClick={() => setApplyStep(1)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800"
                      >
                        <ArrowLeft className="h-4 w-4" />
                        <span>Go back to Country select</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3: Complete Personal & Passport Form */}
              {applyStep === 3 && selectedCountry && selectedVisa && (
                <div className="space-y-6">
                  <div className="text-center">
                    <h2 className="font-display text-2xl font-bold text-slate-800">Complete Application Form</h2>
                    <p className="text-slate-500 text-xs mt-1">Provide accurate passport and travel metadata. Government review relies strictly on these fields.</p>
                  </div>

                  <form onSubmit={handleCreateApplication} className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm space-y-6">
                    <div className="border-b border-slate-100 pb-4">
                      <h3 className="font-display text-sm font-bold text-slate-800">Passport Metadata</h3>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Passport Number</label>
                        <input
                          required
                          type="text"
                          placeholder="e.g. LH980756"
                          value={formData.passportNumber}
                          onChange={(e) => setFormData((prev) => ({ ...prev, passportNumber: e.target.value.toUpperCase() }))}
                          className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all font-mono"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Your Current Nationality</label>
                        <input
                          required
                          type="text"
                          placeholder="e.g. United States"
                          value={formData.nationality}
                          onChange={(e) => setFormData((prev) => ({ ...prev, nationality: e.target.value }))}
                          className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Passport Issue Date</label>
                        <input
                          required
                          type="date"
                          value={formData.passportIssueDate}
                          onChange={(e) => setFormData((prev) => ({ ...prev, passportIssueDate: e.target.value }))}
                          className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all font-mono"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Passport Expiry Date</label>
                        <input
                          required
                          type="date"
                          value={formData.passportExpiryDate}
                          onChange={(e) => setFormData((prev) => ({ ...prev, passportExpiryDate: e.target.value }))}
                          className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all font-mono"
                        />
                      </div>
                    </div>

                    <div className="border-b border-slate-100 pb-4 pt-2">
                      <h3 className="font-display text-sm font-bold text-slate-800">Personal & Contact Details</h3>
                    </div>

                    <div className="grid sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Date of Birth</label>
                        <input
                          required
                          type="date"
                          value={formData.dateOfBirth}
                          onChange={(e) => setFormData((prev) => ({ ...prev, dateOfBirth: e.target.value }))}
                          className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all font-mono"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Gender</label>
                        <select
                          value={formData.gender}
                          onChange={(e) => setFormData((prev) => ({ ...prev, gender: e.target.value }))}
                          className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 bg-white outline-none focus:border-blue-500 transition-all"
                        >
                          <option>Male</option>
                          <option>Female</option>
                          <option>Other</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Phone Number</label>
                        <input
                          required
                          type="tel"
                          placeholder="+1 555-0199"
                          value={formData.phone}
                          onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
                          className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Current Occupation</label>
                        <input
                          required
                          type="text"
                          placeholder="e.g. Software Engineer"
                          value={formData.occupation}
                          onChange={(e) => setFormData((prev) => ({ ...prev, occupation: e.target.value }))}
                          className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Intended Arrival</label>
                        <input
                          required
                          type="date"
                          value={formData.intendedArrivalDate}
                          onChange={(e) => setFormData((prev) => ({ ...prev, intendedArrivalDate: e.target.value }))}
                          className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all font-mono"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Duration (Days)</label>
                        <input
                          required
                          type="number"
                          min={1}
                          value={formData.intendedDurationDays}
                          onChange={(e) => setFormData((prev) => ({ ...prev, intendedDurationDays: e.target.value }))}
                          className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Temporary Address in Host Country</label>
                      <input
                        required
                        type="text"
                        placeholder="e.g. Grand Tokyo Hotel, Room 402, Minato-ku, Tokyo"
                        value={formData.addressInCountry}
                        onChange={(e) => setFormData((prev) => ({ ...prev, addressInCountry: e.target.value }))}
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all"
                      />
                    </div>

                    <div className="pt-4 flex justify-between items-center border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => setApplyStep(2)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800"
                      >
                        <ArrowLeft className="h-4 w-4" />
                        <span>Go back</span>
                      </button>

                      <button
                        type="submit"
                        className="rounded-xl bg-blue-600 hover:bg-blue-700 px-6 py-2.5 text-xs font-semibold text-white shadow-md shadow-blue-500/10 transition-colors"
                      >
                        Submit form details & upload files
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Step 4: Upload files & Stripe checkout */}
              {applyStep === 4 && activeAppForPayment && (
                <div className="space-y-6">
                  <div className="text-center">
                    <h2 className="font-display text-2xl font-bold text-slate-800">Secure File Upload & Payment</h2>
                    <p className="text-slate-500 text-xs mt-1">Upload required biometric documents, then settle payment.</p>
                  </div>

                  {/* Documents upload stack */}
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm space-y-4">
                    <h3 className="font-display text-xs font-bold text-slate-800 uppercase tracking-wider">Required Biometrics</h3>

                    <div className="grid sm:grid-cols-2 gap-4">
                      {/* Passport scan box */}
                      <div className="rounded-xl border border-dashed border-slate-200 p-4 flex flex-col justify-between hover:bg-slate-50/50 transition-colors">
                        <div>
                          <h4 className="text-xs font-semibold text-slate-800">Passport Personal Page Scan</h4>
                          <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">Full color page including MRZ text block.</p>
                        </div>
                        <div className="mt-4 flex items-center justify-between">
                          {uploadProgress['passport'] === 'completed' ? (
                            <span className="flex items-center gap-1 text-[10px] font-semibold text-emerald-600"><CheckCircle className="h-3.5 w-3.5" /> Completed</span>
                          ) : (
                            <div className="flex gap-2 w-full">
                              <label className="flex-1 text-center border border-slate-200 rounded-lg py-1.5 text-[10px] font-bold text-slate-600 hover:bg-slate-100 cursor-pointer transition-colors">
                                <input type="file" accept="image/*,application/pdf" className="hidden" onChange={(e) => handleFileUpload(e, 'passport', activeAppForPayment.id)} />
                                Choose File
                              </label>
                              <button onClick={() => loadDemoFile('passport', activeAppForPayment.id)} className="border border-blue-100 text-blue-600 rounded-lg px-2.5 py-1.5 text-[10px] font-semibold hover:bg-blue-50">Demo</button>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Photo scan box */}
                      <div className="rounded-xl border border-dashed border-slate-200 p-4 flex flex-col justify-between hover:bg-slate-50/50 transition-colors">
                        <div>
                          <h4 className="text-xs font-semibold text-slate-800">Passport Size Photograph</h4>
                          <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">Biometric face portrait with white background.</p>
                        </div>
                        <div className="mt-4 flex items-center justify-between">
                          {uploadProgress['photo'] === 'completed' ? (
                            <span className="flex items-center gap-1 text-[10px] font-semibold text-emerald-600"><CheckCircle className="h-3.5 w-3.5" /> Completed</span>
                          ) : (
                            <div className="flex gap-2 w-full">
                              <label className="flex-1 text-center border border-slate-200 rounded-lg py-1.5 text-[10px] font-bold text-slate-600 hover:bg-slate-100 cursor-pointer transition-colors">
                                <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, 'photo', activeAppForPayment.id)} />
                                Choose File
                              </label>
                              <button onClick={() => loadDemoFile('photo', activeAppForPayment.id)} className="border border-blue-100 text-blue-600 rounded-lg px-2.5 py-1.5 text-[10px] font-semibold hover:bg-blue-50">Demo</button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Payment Simulator */}
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm space-y-6">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <h3 className="font-display text-sm font-bold text-slate-800">Secure Stripe Payment</h3>
                      <span className="text-xs text-slate-400">Total charge: <span className="text-sm font-bold text-slate-800">${activeAppForPayment.price} USD</span></span>
                    </div>

                    {paymentError && (
                      <div className="flex items-center gap-2 rounded-xl bg-red-50 p-3 text-xs text-red-600 border border-red-100">
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        <span>{paymentError}</span>
                      </div>
                    )}

                    <form onSubmit={handleChargeCard} className="space-y-4">
                      <div>
                        <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Card Number</label>
                        <input
                          required
                          type="text"
                          maxLength={19}
                          placeholder="4000 1234 5678 9010"
                          value={cardNumber}
                          onChange={(e) => {
                            // Simple format spacing card input
                            const cleanVal = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
                            const matches = cleanVal.match(/\d{4,16}/g);
                            const match = (matches && matches[0]) || '';
                            const parts = [];
                            for (let i = 0, len = match.length; i < len; i += 4) {
                              parts.push(match.substring(i, i + 4));
                            }
                            if (parts.length > 0) {
                              setCardNumber(parts.join(' '));
                            } else {
                              setCardNumber(cleanVal);
                            }
                          }}
                          className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all font-mono"
                        />
                        <span className="text-[10px] text-slate-400 mt-1 block">To trigger standard declination, enter: <strong className="font-mono">4111 1111 1111 1111</strong></span>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Expiration Date</label>
                          <input
                            required
                            type="text"
                            maxLength={5}
                            placeholder="MM/YY"
                            value={cardExpiry}
                            onChange={(e) => {
                              const v = e.target.value.replace(/[^0-9]/g, '');
                              if (v.length >= 2) {
                                setCardExpiry(`${v.slice(0, 2)}/${v.slice(2, 4)}`);
                              } else {
                                setCardExpiry(v);
                              }
                            }}
                            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all font-mono"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Security Code (CVC)</label>
                          <input
                            required
                            type="password"
                            maxLength={3}
                            placeholder="123"
                            value={cardCvc}
                            onChange={(e) => setCardCvc(e.target.value.replace(/[^0-9]/g, ''))}
                            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all font-mono"
                          />
                        </div>
                      </div>

                      <div className="pt-4 flex items-center justify-between border-t border-slate-100">
                        <span className="text-[10px] text-slate-400 leading-none">Stripe SSL Encryption Certified</span>
                        <button
                          type="submit"
                          disabled={paymentLoading || uploadProgress['passport'] !== 'completed' || uploadProgress['photo'] !== 'completed'}
                          className="rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 px-6 py-2.5 text-xs font-semibold text-white shadow-md shadow-blue-500/10 transition-colors"
                        >
                          {paymentLoading ? 'Processing Charge...' : 'Complete Payment & Settle'}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              {/* Step 5: Success Screen */}
              {applyStep === 5 && activeAppForPayment && (
                <div className="text-center py-12 bg-white rounded-2xl border border-slate-100 p-8 shadow-sm space-y-6">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 animate-bounce">
                    <CheckCircle className="h-8 w-8" />
                  </div>
                  <div className="space-y-2">
                    <h2 className="font-display text-2xl font-bold text-slate-800">Application Submitted!</h2>
                    <p className="text-slate-500 text-xs max-w-md mx-auto leading-relaxed">
                      Your payment of <strong>${activeAppForPayment.price} USD</strong> was accepted. Your visa for <strong>{selectedCountry?.name}</strong> has entered review.
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-4 max-w-sm mx-auto text-xs space-y-2.5 text-left border border-slate-200/60 font-mono">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Application ID</span>
                      <span className="text-slate-700 font-bold">{activeAppForPayment.id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Visa Type</span>
                      <span className="text-slate-700 truncate max-w-[200px]">{activeAppForPayment.visaType}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Status</span>
                      <span className="text-blue-600 font-bold">Submitted</span>
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      onClick={handleFinishWizard}
                      className="rounded-xl bg-blue-600 hover:bg-blue-700 px-6 py-2.5 text-xs font-semibold text-white transition-all shadow-md"
                    >
                      Return to Dashboard
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* Documents Tab */}
          {activeTab === 'documents' && (
            <motion.div
              key="documents"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div>
                <h1 className="font-display text-3xl font-bold text-slate-800">My Document Vault</h1>
                <p className="text-slate-500 text-xs mt-1">Review the status of your uploaded digital files.</p>
              </div>

              <div className="rounded-2xl border border-slate-100 bg-white shadow-sm overflow-hidden">
                {documents.length === 0 ? (
                  <div className="py-16 text-center text-slate-400 space-y-2">
                    <FileText className="h-10 w-10 mx-auto stroke-1" />
                    <p className="text-xs">No documents uploaded yet. Start an application to upload files.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50/50 border-b border-slate-100 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                          <th className="p-4 pl-6">Document Info</th>
                          <th className="p-4">Associated App</th>
                          <th className="p-4">File Type</th>
                          <th className="p-4">Size</th>
                          <th className="p-4">Review Status</th>
                          <th className="p-4 pr-6 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
                        {documents.map((doc) => (
                          <tr key={doc.id} className="hover:bg-slate-50/20">
                            <td className="p-4 pl-6 font-semibold text-slate-800">{doc.name}</td>
                            <td className="p-4 font-mono text-[11px] text-slate-500">{doc.applicationId}</td>
                            <td className="p-4 uppercase text-[10px] tracking-wider font-bold text-slate-400">{doc.type}</td>
                            <td className="p-4 font-mono text-slate-400">{doc.size}</td>
                            <td className="p-4">
                              <span
                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                                  doc.status === 'verified' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                                  doc.status === 'rejected' ? 'bg-red-50 text-red-700 border border-red-100' : 'bg-yellow-50 text-yellow-800 border border-yellow-100'
                                }`}
                              >
                                {doc.status}
                              </span>
                            </td>
                            <td className="p-4 pr-6 text-right">
                              <a
                                href={doc.url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50"
                                title="Download File"
                              >
                                <Download className="h-4 w-4" />
                              </a>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Payments & Receipts Tab */}
          {activeTab === 'payments' && (
            <motion.div
              key="payments"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div>
                <h1 className="font-display text-3xl font-bold text-slate-800">Payments & Invoices</h1>
                <p className="text-slate-500 text-xs mt-1">Review your billing history and download invoice receipts.</p>
              </div>

              <div className="rounded-2xl border border-slate-100 bg-white shadow-sm overflow-hidden">
                {payments.length === 0 ? (
                  <div className="py-16 text-center text-slate-400 space-y-2">
                    <CreditCard className="h-10 w-10 mx-auto stroke-1" />
                    <p className="text-xs">No billing items found.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50/50 border-b border-slate-100 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                          <th className="p-4 pl-6">Transaction ID</th>
                          <th className="p-4">Application ID</th>
                          <th className="p-4">Payment Method</th>
                          <th className="p-4">Amount Charged</th>
                          <th className="p-4">Status</th>
                          <th className="p-4 pr-6 text-right">Invoice Receipt</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
                        {payments.map((p) => (
                          <tr key={p.id} className="hover:bg-slate-50/20">
                            <td className="p-4 pl-6 font-mono font-semibold text-slate-800">{p.transactionId}</td>
                            <td className="p-4 font-mono text-slate-500">{p.applicationId}</td>
                            <td className="p-4 text-slate-500">{p.paymentMethod}</td>
                            <td className="p-4 font-bold text-slate-800">${p.amount} {p.currency}</td>
                            <td className="p-4">
                              <span
                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                                  p.status === 'succeeded' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-red-50 text-red-700 border border-red-100'
                                }`}
                              >
                                {p.status}
                              </span>
                            </td>
                            <td className="p-4 pr-6 text-right">
                              <button
                                onClick={() => {
                                  // Printable simple invoice alert or printable element toggle
                                  alert(`
=== OFFICIAL INVOICE RECEIPT ===
E-Visa Platform, Inc.
HQ: 100 International Parkway, NY
--------------------------------
Transaction ID: ${p.transactionId}
Charged Email: ${p.userEmail}
Visa Application: ${p.applicationId}
Payment Method: ${p.paymentMethod}
Amount: $${p.amount}.00 USD
Status: CHARGED - PAID
--------------------------------
Thank you for your business!`);
                                }}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-[11px] font-semibold text-slate-500 hover:text-slate-800 hover:bg-slate-50"
                              >
                                <Download className="h-3.5 w-3.5" />
                                <span>Get Receipt</span>
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Profile Settings Tab */}
          {activeTab === 'profile' && (
            <motion.div
              key="profile"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="max-w-xl space-y-6"
            >
              <div>
                <h1 className="font-display text-3xl font-bold text-slate-800">Profile Configuration</h1>
                <p className="text-slate-500 text-xs mt-1">Manage personal account credentials and display name.</p>
              </div>

              {profileSuccess && (
                <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3.5 text-xs text-emerald-700 border border-emerald-100 animate-fade-in">
                  <CheckCircle className="h-4 w-4 shrink-0" />
                  <span>{profileSuccess}</span>
                </div>
              )}

              <form onSubmit={handleUpdateProfile} className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm space-y-4">
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Email Address (Immutable)</label>
                  <input
                    disabled
                    type="email"
                    value={user.email}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-400 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Full Name</label>
                  <input
                    required
                    type="text"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-blue-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">New Password (Leave blank to keep same)</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={profilePassword}
                    onChange={(e) => setProfilePassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-blue-500 transition-colors"
                  />
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    className="rounded-xl bg-blue-600 hover:bg-blue-700 px-5 py-2.5 text-xs font-semibold text-white shadow-md shadow-blue-500/10 transition-colors"
                  >
                    Save profile adjustments
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Detailed Application Modal overlay */}
      <AnimatePresence>
        {selectedAppDetail && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setSelectedAppDetail(null)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-100 bg-white p-8 shadow-2xl space-y-6"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <span className="text-[10px] font-mono text-slate-400">ID: {selectedAppDetail.id}</span>
                  <h3 className="font-display text-xl font-bold text-slate-800 mt-1">{selectedAppDetail.destinationCountry} - {selectedAppDetail.visaType}</h3>
                </div>
                <span className={`rounded-full border px-3 py-0.5 text-xs font-semibold ${getStatusStyle(selectedAppDetail.status)}`}>
                  {selectedAppDetail.status}
                </span>
              </div>

              {/* Review notes if any */}
              {selectedAppDetail.reviewerNotes && (
                <div className="p-4 rounded-xl border border-blue-100 bg-blue-50/20 text-xs">
                  <h5 className="font-semibold text-blue-800">Admin Reviewer Comments</h5>
                  <p className="text-slate-600 mt-1">{selectedAppDetail.reviewerNotes}</p>
                </div>
              )}

              {/* Grid: Form answers */}
              <div className="grid sm:grid-cols-2 gap-4 text-xs border-b border-slate-100 pb-6">
                <div>
                  <span className="block text-slate-400 font-semibold text-[10px] uppercase">Passport Number</span>
                  <span className="font-medium text-slate-800 font-mono mt-1 block">{selectedAppDetail.formData.passportNumber}</span>
                </div>
                <div>
                  <span className="block text-slate-400 font-semibold text-[10px] uppercase">Nationality</span>
                  <span className="font-medium text-slate-800 mt-1 block">{selectedAppDetail.formData.nationality}</span>
                </div>
                <div>
                  <span className="block text-slate-400 font-semibold text-[10px] uppercase">Intended Arrival Date</span>
                  <span className="font-medium text-slate-800 mt-1 block font-mono">{selectedAppDetail.formData.intendedArrivalDate}</span>
                </div>
                <div>
                  <span className="block text-slate-400 font-semibold text-[10px] uppercase">Occupation</span>
                  <span className="font-medium text-slate-800 mt-1 block">{selectedAppDetail.formData.occupation}</span>
                </div>
                <div>
                  <span className="block text-slate-400 font-semibold text-[10px] uppercase">Phone Number</span>
                  <span className="font-medium text-slate-800 mt-1 block">{selectedAppDetail.formData.phone}</span>
                </div>
                <div>
                  <span className="block text-slate-400 font-semibold text-[10px] uppercase">Host Address</span>
                  <span className="font-medium text-slate-800 mt-1 block truncate max-w-[200px]">{selectedAppDetail.formData.addressInCountry}</span>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() => setSelectedAppDetail(null)}
                  className="rounded-xl bg-slate-100 hover:bg-slate-200 px-5 py-2 text-xs font-semibold text-slate-600 transition-colors"
                >
                  Close Detail
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
