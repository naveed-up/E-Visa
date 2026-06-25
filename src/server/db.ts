/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import {
  User,
  Application,
  Document,
  VisaType,
  Country,
  Payment,
  Notification,
  AuditLog,
} from '../types.js';

const DB_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DB_DIR, 'db.json');

// Ensure db directory and file exist
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

interface DatabaseSchema {
  users: User[];
  applications: Application[];
  documents: Document[];
  visaTypes: VisaType[];
  countries: Country[];
  payments: Payment[];
  notifications: Notification[];
  auditLogs: AuditLog[];
}

export function hashPassword(password: string): string {
  const salt = 'evisa_secret_salt_123';
  return crypto
    .createHmac('sha256', salt)
    .update(password)
    .digest('hex');
}

const DEFAULT_COUNTRIES: Country[] = [
  {
    id: 'c1',
    name: 'Japan',
    code: 'JP',
    continent: 'Asia',
    isPopular: true,
    imageUrl: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'c2',
    name: 'Australia',
    code: 'AU',
    continent: 'Oceania',
    isPopular: true,
    imageUrl: 'https://images.unsplash.com/photo-1523482580672-f109ba8cb9be?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'c3',
    name: 'France',
    code: 'FR',
    continent: 'Europe',
    isPopular: true,
    imageUrl: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'c4',
    name: 'Vietnam',
    code: 'VN',
    continent: 'Asia',
    isPopular: true,
    imageUrl: 'https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'c5',
    name: 'United Arab Emirates',
    code: 'AE',
    continent: 'Middle East',
    isPopular: true,
    imageUrl: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'c6',
    name: 'United Kingdom',
    code: 'GB',
    continent: 'Europe',
    isPopular: false,
    imageUrl: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=800&q=80',
  },
];

const DEFAULT_VISA_TYPES: VisaType[] = [
  // Japan
  {
    id: 'v1',
    countryId: 'c1',
    name: 'eVisa Tourist (Single Entry)',
    description: 'For short-term tourism up to 90 days. Ideal for vacationing and sightseeing.',
    duration: '90 Days',
    entryType: 'Single Entry',
    processingTime: '5 Business Days',
    price: 30,
    requirements: [
      'Passport valid for at least 6 months with 2 blank pages',
      'Recent passport-sized color photograph (white background)',
      'Proof of return or onward travel ticket',
      'Recent bank statement showing sufficient funds (min $1,500)',
    ],
  },
  {
    id: 'v2',
    countryId: 'c1',
    name: 'Business eVisa (Single Entry)',
    description: 'For business meetings, negotiations, conferences, or signing contracts.',
    duration: '90 Days',
    entryType: 'Single Entry',
    processingTime: '3 Business Days',
    price: 45,
    requirements: [
      'Passport valid for at least 6 months',
      'Invitation letter from the hosting Japanese company/organization',
      'Company dispatch letter stating purpose of travel',
      'Proof of accommodation bookings',
    ],
  },
  // Australia
  {
    id: 'v3',
    countryId: 'c2',
    name: 'ETA Tourist Visa (Subclass 601)',
    description: 'Electronic Travel Authority for multiple short-term tourist stays up to 3 months.',
    duration: '12 Months (3-month stay per entry)',
    entryType: 'Multiple Entry',
    processingTime: '24 Hours',
    price: 20,
    requirements: [
      'Passport from an ETA-eligible country valid for 6 months',
      'Email address and valid payment method',
      'Declaration of health and good character standards',
    ],
  },
  // France (Schengen)
  {
    id: 'v4',
    countryId: 'c3',
    name: 'Short-Stay Schengen Visa',
    description: 'Allows travel across the entire Schengen Zone for tourism, transit, or family visits.',
    duration: '90 Days',
    entryType: 'Single Entry',
    processingTime: '10-15 Business Days',
    price: 85,
    requirements: [
      'Schengen Visa application form',
      'Two recent biometric passport photos',
      'Travel medical insurance (min €30,000 coverage)',
      'Sufficient financial support proof (bank statements)',
      'Detailed travel itinerary and hotel booking reservations',
    ],
  },
  // Vietnam
  {
    id: 'v5',
    countryId: 'c4',
    name: 'eVisa Tourist (30 Days)',
    description: 'Electronic entry visa for tourists to explore the beautiful landscapes of Vietnam.',
    duration: '30 Days',
    entryType: 'Single Entry',
    processingTime: '3 Business Days',
    price: 25,
    requirements: [
      'Passport portrait photo (4x6cm, straight face, no glasses)',
      'Scan of passport personal data page (full page showing MRZ code)',
      'Intended entry/exit ports',
      'Temporary residential address details in Vietnam',
    ],
  },
  // UAE
  {
    id: 'v6',
    countryId: 'c5',
    name: 'Tourist eVisa (30 Days)',
    description: 'For short-term leisure or visiting friends/family in Abu Dhabi, Dubai, etc.',
    duration: '30 Days',
    entryType: 'Single Entry',
    processingTime: '48 Hours',
    price: 90,
    requirements: [
      'Color copy of passport info page (min 6 months validity)',
      'Passport size photo with white background',
      'Confirmed return flight tickets',
      'Hotel booking or host residence invitation letter',
    ],
  },
];

const INITIAL_DB: DatabaseSchema = {
  users: [
    {
      id: 'u-admin',
      email: 'naveedjawaid92@gmail.com',
      passwordHash: hashPassword('password123'),
      name: 'Naveed Jawaid',
      role: 'admin',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'u-admin2',
      email: 'admin@evisa.com',
      passwordHash: hashPassword('admin123'),
      name: 'E-Visa Admin',
      role: 'admin',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'u-customer',
      email: 'customer@evisa.com',
      passwordHash: hashPassword('password123'),
      name: 'John Doe',
      role: 'customer',
      createdAt: new Date().toISOString(),
    },
  ],
  applications: [],
  documents: [],
  visaTypes: DEFAULT_VISA_TYPES,
  countries: DEFAULT_COUNTRIES,
  payments: [],
  notifications: [],
  auditLogs: [],
};

// Initialize file if not present
if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(DB_FILE, JSON.stringify(INITIAL_DB, null, 2), 'utf-8');
} else {
  // Validate schema and migrate if needed
  try {
    const content = fs.readFileSync(DB_FILE, 'utf-8');
    const db = JSON.parse(content) as DatabaseSchema;
    let modified = false;

    // Check if the current user email is inside the admin array, if not, add/update it
    const hasCurrentUserAdmin = db.users.some(u => u.email === 'naveedjawaid92@gmail.com');
    if (!hasCurrentUserAdmin) {
      db.users.push({
        id: 'u-admin',
        email: 'naveedjawaid92@gmail.com',
        passwordHash: hashPassword('password123'),
        name: 'Naveed Jawaid',
        role: 'admin',
        createdAt: new Date().toISOString(),
      });
      modified = true;
    }

    if (!db.countries || db.countries.length === 0) {
      db.countries = DEFAULT_COUNTRIES;
      modified = true;
    }
    if (!db.visaTypes || db.visaTypes.length === 0) {
      db.visaTypes = DEFAULT_VISA_TYPES;
      modified = true;
    }
    if (!db.auditLogs) {
      db.auditLogs = [];
      modified = true;
    }

    if (modified) {
      fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
    }
  } catch (err) {
    // If corruption, reset to initial
    fs.writeFileSync(DB_FILE, JSON.stringify(INITIAL_DB, null, 2), 'utf-8');
  }
}

export function readDb(): DatabaseSchema {
  try {
    const content = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(content) as DatabaseSchema;
  } catch (err) {
    return INITIAL_DB;
  }
}

export function writeDb(db: DatabaseSchema): void {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
}

export function logAudit(userId: string, userEmail: string, action: string, details: string) {
  const db = readDb();
  const log: AuditLog = {
    id: 'log-' + crypto.randomBytes(4).toString('hex'),
    userId,
    userEmail,
    action,
    details,
    createdAt: new Date().toISOString(),
  };
  db.auditLogs.unshift(log);
  writeDb(db);
}

export function createNotification(userId: string, title: string, message: string, type: 'account' | 'application' | 'payment') {
  const db = readDb();
  const notification: Notification = {
    id: 'notif-' + crypto.randomBytes(4).toString('hex'),
    userId,
    title,
    message,
    read: false,
    type,
    createdAt: new Date().toISOString(),
  };
  db.notifications.unshift(notification);
  writeDb(db);
}
