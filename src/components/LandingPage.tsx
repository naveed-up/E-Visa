/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Globe,
  ArrowRight,
  Clock,
  ShieldCheck,
  CheckCircle,
  HelpCircle,
  FileText,
  Mail,
  Phone,
  MapPin,
  ChevronDown,
  User,
  Activity,
  Heart,
  ChevronRight,
} from 'lucide-react';
import { Country, VisaType } from '../types.js';

interface LandingPageProps {
  onStartApplication: () => void;
  countries: Country[];
  visaTypes: VisaType[];
  currentSubPage: string;
  onNavigateSubPage: (page: string) => void;
}

export default function LandingPage({
  onStartApplication,
  countries,
  visaTypes,
  currentSubPage,
  onNavigateSubPage,
}: LandingPageProps) {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const faqs = [
    {
      q: 'What is an eVisa?',
      a: 'An eVisa (Electronic Visa) is an official document issued electronically by a country’s immigration department. It operates entirely digitally, linking your passport number to your authorized entry grant in the government’s system without requiring physical stamp inserts.',
    },
    {
      q: 'How long does the application process take?',
      a: 'Processing times vary dynamically by destination. For example, Australia ETAs are processed almost instantly (under 24 hours). Japan and UAE tourist eVisas take 3 to 5 business days, while France Schengen processing can require up to 15 business days.',
    },
    {
      q: 'What documents are required to apply?',
      a: 'Most eVisas require a digital scan of your passport’s personal info page (valid for at least 6 months), a recent passport-style color photo, travel itinerary tickets, and proof of sufficient bank funds. Check requirements for specific visas during checkout.',
    },
    {
      q: 'Is my personal and payment data secure?',
      a: 'Absolutely. We enforce bank-grade SHA-256 data encryption and run direct card transactions via our payment gateway partner. Uploaded passport files and sensitive documents are saved in highly secure sandboxed disk spaces and only visible to verified security agents.',
    },
    {
      q: 'Can I check my visa status at any time?',
      a: 'Yes! Once you submit your application, you can log into your Customer Dashboard to track updates. We will also trigger real-time system alerts and email logs for changes like "Under Review," "Approved," or "Requires Action."',
    },
  ];

  const popularCountries = countries.filter((c) => c.isPopular);

  // Home Main View Render
  const renderHome = () => (
    <>
      {/* Hero Section */}
      <section className="relative overflow-hidden py-24 md:py-32 bg-slate-900 text-white">
        {/* Subtle Background Gradients */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-900/40 via-slate-900 to-slate-900" />

        <div className="relative mx-auto max-w-7xl px-6 md:px-12">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="space-y-6"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-800/50 px-3.5 py-1.5 text-xs font-semibold text-blue-400">
                <Globe className="h-3.5 w-3.5 animate-spin-slow" />
                <span>Next-Gen Global Entry eVisa Platform</span>
              </div>
              <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1]">
                Global Travel Starts <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-indigo-500 bg-clip-text text-transparent">Here</span>
              </h1>
              <p className="text-base md:text-lg text-slate-300 leading-relaxed max-w-xl">
                Apply for travel visas online in under 10 minutes. Fully automated review, real-time tracking, secure document vault, and instant approval.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 pt-2">
                <button
                  onClick={onStartApplication}
                  className="group inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-6 py-3.5 text-sm font-semibold shadow-lg shadow-blue-600/10 hover:shadow-blue-600/20 active:scale-98 transition-all"
                >
                  <span>Start New Application</span>
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                </button>
                <a
                  href="#how-it-works"
                  className="inline-flex items-center justify-center rounded-xl border border-slate-700 bg-slate-800/40 hover:bg-slate-800/80 px-6 py-3.5 text-sm font-semibold hover:text-white transition-colors"
                >
                  See How It Works
                </a>
              </div>

              {/* Badges */}
              <div className="grid grid-cols-3 gap-6 pt-8 border-t border-slate-800">
                <div>
                  <h4 className="font-display text-2xl font-bold text-white">99.4%</h4>
                  <p className="text-xs text-slate-400 mt-1">Approval Rate</p>
                </div>
                <div>
                  <h4 className="font-display text-2xl font-bold text-white">10M+</h4>
                  <p className="text-xs text-slate-400 mt-1">Insured Visitors</p>
                </div>
                <div>
                  <h4 className="font-display text-2xl font-bold text-white">&lt; 24h</h4>
                  <p className="text-xs text-slate-400 mt-1">Average ETA Turnaround</p>
                </div>
              </div>
            </motion.div>

            {/* Visual Hero Mockup */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative hidden md:block"
            >
              <div className="relative rounded-2xl border border-slate-800 bg-slate-950 p-2 shadow-2xl overflow-hidden group">
                <div className="flex items-center gap-1.5 bg-slate-900 px-3.5 py-2.5 rounded-t-lg border-b border-slate-800/50">
                  <div className="h-2 w-2 rounded-full bg-red-500" />
                  <div className="h-2 w-2 rounded-full bg-yellow-500" />
                  <div className="h-2 w-2 rounded-full bg-green-500" />
                  <div className="ml-2 text-[10px] text-slate-500 font-mono">https://evisa-platform.com/portal</div>
                </div>
                <img
                  src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=1200&q=80"
                  alt="SaaS interface mockup"
                  referrerPolicy="no-referrer"
                  className="rounded-b-lg w-full h-[320px] object-cover opacity-85 group-hover:scale-101 transition-transform duration-700"
                />
                <div className="absolute inset-x-4 bottom-4 rounded-xl border border-slate-800 bg-slate-900/90 backdrop-blur-md p-4 flex items-center justify-between shadow-lg">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">
                      <ShieldCheck className="h-5 w-5" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-xs text-white leading-none">Instant Australia ETA Granted</h4>
                      <span className="text-[10px] text-slate-400">Linked to Passport #LH7899</span>
                    </div>
                  </div>
                  <span className="rounded-full bg-emerald-500/20 border border-emerald-500/30 px-2.5 py-1 text-[10px] font-semibold text-emerald-400">Approved</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Popular Services / Destinations */}
      <section id="services" className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-6 md:px-12">
          <div className="mb-12 text-center">
            <h2 className="font-display text-3xl font-bold tracking-tight text-slate-800 md:text-4xl">
              Popular Destinations
            </h2>
            <p className="mt-2 text-slate-500 max-w-lg mx-auto text-sm">
              Explore processing times, requirements, and prices for our primary e-visa corridors.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {popularCountries.map((country) => {
              const visa = visaTypes.find((v) => v.countryId === country.id);
              return (
                <div
                  key={country.id}
                  className="group overflow-hidden rounded-2xl border border-slate-100 bg-slate-50/50 shadow-sm hover:shadow-md hover:bg-white transition-all duration-300"
                >
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={country.imageUrl}
                      alt={country.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent" />
                    <span className="absolute top-4 left-4 rounded-full bg-blue-600 px-3 py-1 text-[11px] font-semibold tracking-wider uppercase text-white">
                      {country.continent}
                    </span>
                    <h3 className="absolute bottom-4 left-4 font-display text-2xl font-bold text-white">
                      {country.name}
                    </h3>
                  </div>

                  <div className="p-6">
                    {visa ? (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                            Service Type
                          </span>
                          <span className="text-xs font-bold text-slate-700">
                            {visa.name.split(' (')[0]}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-4 text-xs border-b border-slate-100 pb-3">
                          <div>
                            <span className="block text-slate-400">Duration</span>
                            <span className="font-semibold text-slate-700">{visa.duration}</span>
                          </div>
                          <div>
                            <span className="block text-slate-400">Processing Time</span>
                            <span className="font-semibold text-slate-700">{visa.processingTime}</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-1">
                          <div>
                            <span className="block text-[10px] text-slate-400 uppercase tracking-wider">Fee starts from</span>
                            <span className="text-2xl font-bold text-slate-900">${visa.price} <span className="text-xs font-normal text-slate-400">USD</span></span>
                          </div>
                          <button
                            onClick={onStartApplication}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition-colors"
                          >
                            <ChevronRight className="h-5 w-5" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400">eVisa portal coming soon for this region.</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-20 bg-slate-50 border-y border-slate-100">
        <div className="mx-auto max-w-7xl px-6 md:px-12">
          <div className="mb-16 text-center">
            <h2 className="font-display text-3xl font-bold tracking-tight text-slate-800 md:text-4xl">
              Apply in 3 Simple Steps
            </h2>
            <p className="mt-2 text-slate-500 max-w-lg mx-auto text-sm">
              We have eliminated bureaucracy to bring you an intuitive 100% digital experience.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-12 relative">
            {/* Step 1 */}
            <div className="relative space-y-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white font-display text-lg font-bold shadow-md shadow-blue-500/10">
                1
              </div>
              <h3 className="font-display text-xl font-bold text-slate-800">Fill Application Form</h3>
              <p className="text-sm text-slate-500 leading-relaxed">
                Select your destination country and complete our unified, smart web form. Our engine validates passport fields dynamically to prevent errors.
              </p>
            </div>

            {/* Step 2 */}
            <div className="relative space-y-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white font-display text-lg font-bold shadow-md shadow-blue-500/10">
                2
              </div>
              <h3 className="font-display text-xl font-bold text-slate-800">Secure Document Upload</h3>
              <p className="text-sm text-slate-500 leading-relaxed">
                Drag and drop scans of your passport data page, hotel bookings, or photo. No printing, scanning, or postage required.
              </p>
            </div>

            {/* Step 3 */}
            <div className="relative space-y-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white font-display text-lg font-bold shadow-md shadow-blue-500/10">
                3
              </div>
              <h3 className="font-display text-xl font-bold text-slate-800">Complete Payment & Get Approved</h3>
              <p className="text-sm text-slate-500 leading-relaxed">
                Settle fees via our checkout. Our expert system handles the rest, notifying you instantly when your official visa is granted.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Security & Features */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-6 md:px-12">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="font-display text-3xl font-bold tracking-tight text-slate-800 md:text-4xl">
                Built For Speed and Complete Security
              </h2>
              <p className="mt-4 text-slate-500 text-sm leading-relaxed">
                We handle the heavy lifting of interacting with government portals so you can focus purely on packing your bags. Your personal data is locked securely.
              </p>

              <div className="mt-8 space-y-4">
                <div className="flex items-start gap-3">
                  <div className="mt-1 flex h-5 w-5 items-center justify-center rounded bg-emerald-50 text-emerald-600">
                    <CheckCircle className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-slate-800">Instant PDF Delivery</h4>
                    <p className="text-xs text-slate-500 mt-0.5">Approved visas are sent as an immediate downloadable PDF, linked to your profile.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="mt-1 flex h-5 w-5 items-center justify-center rounded bg-emerald-50 text-emerald-600">
                    <CheckCircle className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-slate-800">Automated Smart Diagnostics</h4>
                    <p className="text-xs text-slate-500 mt-0.5">We review uploads instantly to ensure standard sizes, resolutions, and formatting pass rules.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="mt-1 flex h-5 w-5 items-center justify-center rounded bg-emerald-50 text-emerald-600">
                    <CheckCircle className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-slate-800">Real-Time SMS & Email Alerts</h4>
                    <p className="text-xs text-slate-500 mt-0.5">Get updated automatically at each leg of your application’s journey.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl border border-slate-100 p-8 space-y-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Clock className="h-6 w-6" />
              </div>
              <h3 className="font-display text-2xl font-bold text-slate-800">Need immediate answers?</h3>
              <p className="text-sm text-slate-500 leading-relaxed">
                Our AI assistant is integrated server-side with Gemini, ready to answer questions about any visa types or requirements. Click the bubble in the bottom right corner to begin chatting!
              </p>
              <button
                onClick={onStartApplication}
                className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
              >
                <span>Launch Application Portal</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FAQs Section */}
      <section id="faq" className="py-20 bg-slate-50 border-t border-slate-100">
        <div className="mx-auto max-w-3xl px-6">
          <div className="mb-12 text-center">
            <h2 className="font-display text-3xl font-bold tracking-tight text-slate-800">
              Frequently Asked Questions
            </h2>
            <p className="mt-2 text-slate-500 text-sm">
              Everything you need to know about e-visas and our streamlined application platform.
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm transition-all"
              >
                <button
                  onClick={() => setActiveFaq(activeFaq === index ? null : index)}
                  className="flex w-full items-center justify-between px-5 py-4 text-left font-semibold text-sm text-slate-800 hover:bg-slate-50/50 transition-colors"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 text-slate-400 transition-transform duration-300 ${
                      activeFaq === index ? 'rotate-180 text-blue-600' : ''
                    }`}
                  />
                </button>
                {activeFaq === index && (
                  <div className="px-5 pb-5 pt-1 border-t border-slate-100 text-xs text-slate-500 leading-relaxed">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-6 md:px-12">
          <div className="mb-12 text-center">
            <h2 className="font-display text-3xl font-bold tracking-tight text-slate-800 md:text-4xl">
              Get In Touch
            </h2>
            <p className="mt-2 text-slate-500 max-w-lg mx-auto text-sm">
              Have unique questions or need enterprise integrations? Our human support team is ready to help.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-12 max-w-4xl mx-auto">
            <div className="space-y-6">
              <h3 className="font-display text-2xl font-bold text-slate-800">Office Coordinates</h3>
              <p className="text-sm text-slate-500 leading-relaxed">
                We operate under 24/7 service patterns to monitor international visa queues. Feel free to reach out via channels below.
              </p>

              <div className="space-y-4">
                <div className="flex items-center gap-3.5 text-sm text-slate-600">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="block text-xs text-slate-400">Electronic Mail</span>
                    <a href="mailto:support@evisa-platform.com" className="font-medium hover:text-blue-600">support@evisa-platform.com</a>
                  </div>
                </div>

                <div className="flex items-center gap-3.5 text-sm text-slate-600">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="block text-xs text-slate-400">Direct Support Line</span>
                    <span className="font-medium">+1 (800) 555-VISA</span>
                  </div>
                </div>

                <div className="flex items-center gap-3.5 text-sm text-slate-600">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="block text-xs text-slate-400">HQ Address</span>
                    <span className="font-medium">100 International Parkway, Suite 500, New York, NY</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Direct message form */}
            <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-8 shadow-sm">
              <h4 className="font-display text-lg font-bold text-slate-800 mb-4">Send a Direct Message</h4>
              <form onSubmit={(e) => { e.preventDefault(); alert('Thank you! Your message has been received. Our team will contact you shortly.'); }} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Your Name</label>
                  <input required type="text" className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs outline-none focus:border-blue-500 transition-colors" />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Email Address</label>
                  <input required type="email" className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs outline-none focus:border-blue-500 transition-colors" />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Your Message</label>
                  <textarea required rows={3} className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs outline-none focus:border-blue-500 transition-colors"></textarea>
                </div>
                <button type="submit" className="w-full rounded-xl bg-blue-600 hover:bg-blue-700 py-2.5 text-xs font-semibold text-white transition-all shadow-sm">
                  Send Message
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );

  // About Us Subpage Render
  const renderAbout = () => (
    <div className="bg-white py-16 animate-fade-in">
      <div className="mx-auto max-w-4xl px-6">
        <h2 className="font-display text-3xl font-bold text-slate-800 mb-4">About Us</h2>
        <p className="text-slate-600 mb-6 leading-relaxed text-sm">
          Founded by travel tech veterans, E-Visa Platform has re-architected global border permissions. Our mission is simple: eliminate visual friction, paperwork, and delays from international travel clearance.
        </p>
        <p className="text-slate-600 mb-6 leading-relaxed text-sm">
          We integrate advanced OCR, secure document scanning, and robust server-side processing to securely and quickly validate applications before routing them directly to government immigration portals.
        </p>

        <div className="grid md:grid-cols-2 gap-6 mt-12">
          <div className="p-6 rounded-xl border border-slate-100 bg-slate-50/50">
            <h4 className="font-display font-semibold text-slate-800 mb-2 text-base">Our Core Values</h4>
            <p className="text-slate-500 text-xs leading-relaxed">
              We prioritize complete security, operational transparency, and design-centric ease above all else, ensuring user data is locked safe while processing travels at lightspeed.
            </p>
          </div>
          <div className="p-6 rounded-xl border border-slate-100 bg-slate-50/50">
            <h4 className="font-display font-semibold text-slate-800 mb-2 text-base">Global Presence</h4>
            <p className="text-slate-500 text-xs leading-relaxed">
              Supporting over 5 international major e-visa programs, our platform operates 24/7 matching changing requirements instantly.
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  // Privacy Policy Subpage Render
  const renderPrivacy = () => (
    <div className="bg-white py-16 animate-fade-in">
      <div className="mx-auto max-w-3xl px-6 prose prose-slate">
        <h2 className="font-display text-3xl font-bold text-slate-800 mb-6">Privacy Policy</h2>
        <div className="text-slate-600 text-xs space-y-4 leading-relaxed">
          <p className="font-semibold">Last updated: June 25, 2026</p>
          <p>
            E-Visa Platform is committed to protecting your personal information. This Privacy Policy outlines how we collect, use, and secure data uploaded during your visa application journey.
          </p>
          <h4 className="font-semibold text-slate-800 text-sm mt-4 uppercase tracking-wider">1. Information We Collect</h4>
          <p>
            We collect personal identity data including name, passport number, gender, date of birth, contact details, email, and scan documents (passport photos, bank files, itineraries) strictly to process your visa request.
          </p>
          <h4 className="font-semibold text-slate-800 text-sm mt-4 uppercase tracking-wider">2. How We Secure Your Data</h4>
          <p>
            All submitted files are saved to securely sandboxed directories. Access is gated strictly by authentication tokens and restricted to verified administrators and reviewers. Payments are securely processed via Stripe integration without logging actual card credentials.
          </p>
          <h4 className="font-semibold text-slate-800 text-sm mt-4 uppercase tracking-wider">3. Data Retention</h4>
          <p>
            Personal document uploads are deleted automatically 30 days after the application is Approved or Rejected. Basic audit logs and application history entries are retained indefinitely to prevent fraudulent re-applications.
          </p>
        </div>
      </div>
    </div>
  );

  // Terms and Conditions Subpage Render
  const renderTerms = () => (
    <div className="bg-white py-16 animate-fade-in">
      <div className="mx-auto max-w-3xl px-6">
        <h2 className="font-display text-3xl font-bold text-slate-800 mb-6">Terms and Conditions</h2>
        <div className="text-slate-600 text-xs space-y-4 leading-relaxed">
          <p className="font-semibold">Last updated: June 25, 2026</p>
          <p>
            By accessing or using the E-Visa Platform, you agree to comply with and be bound by the following Terms and Conditions of service.
          </p>
          <h4 className="font-semibold text-slate-800 text-sm mt-4 uppercase tracking-wider">1. Application Accuracy</h4>
          <p>
            Users are solely responsible for inputting 100% accurate information. Any spelling errors, incorrect passport numbers, or invalid expiry dates will result in immediate government visa rejections. E-Visa Platform is not liable for fees lost to user entry mistakes.
          </p>
          <h4 className="font-semibold text-slate-800 text-sm mt-4 uppercase tracking-wider">2. Fees and Refund Policy</h4>
          <p>
            Government application fees and service charges are processed immediately upon payment submission. Once an application is reviewed or submitted to a sovereign government authority, all processing costs are entirely non-refundable.
          </p>
          <h4 className="font-semibold text-slate-800 text-sm mt-4 uppercase tracking-wider">3. Immigration Decisions</h4>
          <p>
            E-Visa Platform provides streamlined electronic review and liaison routing. Ultimate approval or rejection decisions rest exclusively with the sovereign immigration authorities of the destination country. No guarantee of entry approval is implied or made.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="bg-slate-50 min-h-screen flex flex-col">
      {/* Dynamic Subpage Router rendering */}
      <main className="flex-1">
        {currentSubPage === 'home' && renderHome()}
        {currentSubPage === 'about' && renderAbout()}
        {currentSubPage === 'faq' && renderHome()} {/* Home already includes a robust FAQ section anchored */}
        {currentSubPage === 'privacy' && renderPrivacy()}
        {currentSubPage === 'terms' && renderTerms()}
      </main>

      {/* Landing Footer */}
      <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 py-16 mt-auto">
        <div className="mx-auto max-w-7xl px-6 md:px-12 grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1 space-y-4">
            <div className="flex items-center gap-2 text-white">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white shadow-md shadow-blue-500/10">
                <Globe className="h-5 w-5" />
              </div>
              <span className="font-display text-lg font-bold">E-Visa Portal</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed max-w-xs">
              Modern digital infrastructure connecting you directly to sovereign visa clearing networks. High speed, complete safety.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">Navigations</h4>
            <ul className="space-y-2.5 text-xs">
              <li><button onClick={() => onNavigateSubPage('home')} className="hover:text-white transition-colors">Home Landing</button></li>
              <li><button onClick={() => onNavigateSubPage('about')} className="hover:text-white transition-colors">About Our Platform</button></li>
              <li><a href="#services" className="hover:text-white transition-colors">Destinations</a></li>
              <li><a href="#how-it-works" className="hover:text-white transition-colors">Workflow</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">Support & FAQ</h4>
            <ul className="space-y-2.5 text-xs">
              <li><a href="#faq" onClick={() => onNavigateSubPage('home')} className="hover:text-white transition-colors">Platform FAQ</a></li>
              <li><a href="#contact" onClick={() => onNavigateSubPage('home')} className="hover:text-white transition-colors">Contact Support</a></li>
              <li><span className="text-slate-500">Service Line: +1 (800) 555-VISA</span></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">Legal Framework</h4>
            <ul className="space-y-2.5 text-xs">
              <li><button onClick={() => onNavigateSubPage('privacy')} className="hover:text-white transition-colors">Privacy Policy</button></li>
              <li><button onClick={() => onNavigateSubPage('terms')} className="hover:text-white transition-colors">Terms of Service</button></li>
              <li><span className="text-slate-500">ISO 27001 Certified Vault</span></li>
            </ul>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-6 md:px-12 mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <p>© {new Date().getFullYear()} E-Visa Service Platform. All rights reserved.</p>
          <p className="text-slate-500">Admin contact: naveedjawaid92@gmail.com</p>
        </div>
      </footer>
    </div>
  );
}
