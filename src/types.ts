/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'admin' | 'customer';

export interface User {
  id: string;
  email: string;
  passwordHash?: string; // Kept private on server, omitted on client
  name: string;
  role: UserRole;
  createdAt: string;
}

export type ApplicationStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Processing'
  | 'Approved'
  | 'Rejected'
  | 'Completed';

export interface Application {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  destinationCountry: string;
  visaType: string;
  status: ApplicationStatus;
  submittedAt: string;
  updatedAt: string;
  reviewedAt?: string;
  reviewerNotes?: string;
  formData: {
    passportNumber: string;
    passportIssueDate: string;
    passportExpiryDate: string;
    nationality: string;
    gender: string;
    dateOfBirth: string;
    occupation: string;
    intendedArrivalDate: string;
    intendedDurationDays: number;
    addressInCountry: string;
    phone: string;
  };
  documentIds: string[];
  price: number;
}

export interface Document {
  id: string;
  userId: string;
  applicationId: string;
  name: string;
  type: 'passport' | 'photo' | 'accommodation' | 'financial' | 'other';
  url: string;
  size: string;
  status: 'pending' | 'verified' | 'rejected';
  createdAt: string;
}

export interface VisaType {
  id: string;
  countryId: string;
  name: string;
  description: string;
  duration: string; // e.g. "90 Days"
  entryType: 'Single Entry' | 'Multiple Entry';
  processingTime: string; // e.g. "3-5 Business Days"
  price: number;
  requirements: string[];
}

export interface Country {
  id: string;
  name: string;
  code: string; // e.g. "FR"
  continent: string;
  isPopular: boolean;
  imageUrl: string;
}

export interface Payment {
  id: string;
  userId: string;
  userEmail: string;
  applicationId: string;
  amount: number;
  currency: string;
  status: 'succeeded' | 'failed' | 'pending';
  paymentMethod: string;
  transactionId: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  read: boolean;
  type: 'account' | 'application' | 'payment';
  createdAt: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  userEmail: string;
  action: string;
  details: string;
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
}
