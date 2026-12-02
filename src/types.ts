/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Ticket {
  id: string; // Unique ticket code, e.g., UNSHAKEN-9823-1A2C
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  phone?: string;
  registeredAt: string;
  checkedIn: boolean;
  checkedInAt: string | null;
  scanHistory?: string[];
  confirmed?: boolean;
}

export interface RegistrationStats {
  totalTickets: number;
  checkedInCount: number;
  remainingCapacity: number;
  maxTickets: number;
  deadline?: string | null;
}
