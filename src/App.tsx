/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Globe, User, ShieldAlert, LogOut, Bell, Compass, FileText, CheckCircle, HelpCircle, X } from 'lucide-react';
import { Country, VisaType, Notification } from './types.js';
import LandingPage from './components/LandingPage.jsx';
import AuthModal from './components/AuthModal.jsx';
import CustomerDashboard from './components/CustomerDashboard.jsx';
import AdminDashboard from './components/AdminDashboard.jsx';
import AIAssistant from './components/AIAssistant.jsx';

export default function App() {
  const [token, setToken] = useState<string | null>(localStorage.getItem('ev_token'));
  const [user, setUser] = useState<any>(JSON.parse(localStorage.getItem('ev_user') || 'null'));

  const [countries, setCountries] = useState<Country[]>([]);
  const [visaTypes, setVisaTypes] = useState<VisaType[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'forgot'>('login');

  // Multi-view Routing
  const [currentSubPage, setCurrentSubPage] = useState<string>('home'); // home, about, privacy, terms

  // App Toasts/Notifications list
  const [toasts, setToasts] = useState<{ id: string; title: string; text: string }[]>([]);

  const fetchMasterData = async () => {
    try {
      const [countriesRes, visasRes] = await Promise.all([
        fetch('/api/countries'),
        fetch('/api/visa-types'),
      ]);

      if (countriesRes.ok) setCountries(await countriesRes.ok ? await countriesRes.json() : []);
      if (visasRes.ok) setVisaTypes(await visasRes.ok ? await visasRes.json() : []);
    } catch (err) {
      console.error('Failed to load countries or visas list', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMasterData();
  }, []);

  const triggerToast = (title: string, text: string) => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, title, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const handleAuthSuccess = (authState: { user: any; token: string }) => {
    localStorage.setItem('ev_token', authState.token);
    localStorage.setItem('ev_user', JSON.stringify(authState.user));
    setToken(authState.token);
    setUser(authState.user);
    triggerToast('Authenticated Successfully', `Welcome, ${authState.user.name}!`);
  };

  const handleLogout = () => {
    localStorage.removeItem('ev_token');
    localStorage.removeItem('ev_user');
    setToken(null);
    setUser(null);
    setCurrentSubPage('home');
    triggerToast('Signed Out', 'You have been safely disconnected.');
  };

  const handleNavigateSubPage = (page: string) => {
    setCurrentSubPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-900 text-white">
        <div className="text-center space-y-4">
          <Globe className="h-12 w-12 mx-auto text-blue-500 animate-spin" />
          <h2 className="font-display text-lg font-semibold tracking-wider text-slate-300">Synchronizing Visa Gateways...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col selection:bg-blue-600/10 selection:text-blue-600">
      {/* Toast notifications container */}
      <div className="fixed top-6 right-6 z-50 pointer-events-none max-w-sm w-full space-y-3">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="pointer-events-auto flex items-start gap-3 rounded-2xl border border-slate-100 bg-white p-4.5 shadow-2xl"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-100 shrink-0">
                <CheckCircle className="h-4.5 w-4.5" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-semibold text-xs text-slate-800 leading-tight">{toast.title}</h4>
                <p className="text-[10px] text-slate-500 mt-1 leading-normal">{toast.text}</p>
              </div>
              <button
                onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
                className="text-slate-400 hover:text-slate-600 transition-colors shrink-0"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Main Orchestrator Header & Gated Navigation */}
      {!token ? (
        <>
          {/* Public Landing Site Header */}
          <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 text-white">
            <div className="mx-auto max-w-7xl px-6 md:px-12 h-18 flex items-center justify-between">
              <button
                onClick={() => handleNavigateSubPage('home')}
                className="flex items-center gap-2.5 text-left hover:opacity-90 transition-all"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md shadow-blue-500/10">
                  <Globe className="h-5 w-5" />
                </div>
                <div>
                  <span className="font-display text-sm font-bold tracking-wide block leading-none">E-Visa Portal</span>
                  <span className="text-[9px] text-slate-400 font-semibold tracking-wider uppercase mt-1 block">Government Liaison</span>
                </div>
              </button>

              {/* Navigation Anchors */}
              <nav className="hidden md:flex items-center gap-8 text-xs font-semibold text-slate-300">
                <button onClick={() => handleNavigateSubPage('home')} className="hover:text-white transition-colors">Home</button>
                <button onClick={() => handleNavigateSubPage('about')} className="hover:text-white transition-colors">About Us</button>
                <a href="#services" onClick={() => handleNavigateSubPage('home')} className="hover:text-white transition-colors">Destinations</a>
                <a href="#how-it-works" onClick={() => handleNavigateSubPage('home')} className="hover:text-white transition-colors">How it works</a>
                <a href="#faq" onClick={() => handleNavigateSubPage('home')} className="hover:text-white transition-colors">FAQ</a>
              </nav>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    setAuthMode('login');
                    setAuthOpen(true);
                  }}
                  className="rounded-xl border border-slate-700 bg-slate-800/40 hover:bg-slate-800/80 px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white transition-all"
                >
                  Sign In
                </button>
                <button
                  onClick={() => {
                    setAuthMode('register');
                    setAuthOpen(true);
                  }}
                  className="rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-blue-500/15 transition-all"
                >
                  Register
                </button>
              </div>
            </div>
          </header>

          <LandingPage
            onStartApplication={() => {
              setAuthMode('register');
              setAuthOpen(true);
            }}
            countries={countries}
            visaTypes={visaTypes}
            currentSubPage={currentSubPage}
            onNavigateSubPage={handleNavigateSubPage}
          />
        </>
      ) : (
        /* Gated dashboards routing depending on verified token authorization role */
        user.role === 'admin' ? (
          <AdminDashboard
            token={token}
            user={user}
            countries={countries}
            visaTypes={visaTypes}
            onLogout={handleLogout}
            onRefreshMasterData={fetchMasterData}
          />
        ) : (
          <CustomerDashboard
            token={token}
            user={user}
            countries={countries}
            visaTypes={visaTypes}
            onLogout={handleLogout}
            onNewNotification={triggerToast}
          />
        )
      )}

      {/* Persistent floating AI Support assistant chatbot bubble */}
      <AIAssistant />

      {/* Authentication modal overlay popup */}
      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        initialMode={authMode}
        onAuthSuccess={handleAuthSuccess}
      />
    </div>
  );
}
