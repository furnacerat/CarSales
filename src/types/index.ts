export interface Note {
  id: string;
  content: string;
  createdAt: string;
}

export interface Customer {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  preferredContact: 'phone' | 'text' | 'email' | 'in-person' | 'call';
  vehiclesInterested: string[];
  tradeInInfo?: string;
  budgetRange: string;
  paymentGoal?: string;
  spouseName?: string;
  familyNotes?: string;
  hobbies?: string;
  work?: string;
  lifeNotes?: string;
  birthday?: string;
  reasonForBuying?: string;
  objections?: string;
  status: 'hot' | 'warm' | 'cold';
  lastVisitDate?: string;
  nextFollowUp?: string;
  notes: Note[];
  createdAt: string;
}

export interface FollowUp {
  id: string;
  customerId: string;
  customerName: string;
  vehicleInterest?: string;
  lastContactDate: string;
  nextContactDate: string;
  leadTemp: 'hot' | 'warm' | 'cold';
  source: string;
  communicationType: 'text' | 'call' | 'email' | 'in-person' | 'phone';
  reason: string;
  notes?: string;
  status: 'pending' | 'completed' | 'no-response' | 'sold' | 'lost';
}

export interface Sale {
  id: string;
  userId: string;
  customerId: string;
  vehicleInterest?: string;
  saleDate: string;
  salePrice: number;
  commission: number;
  status: string;
}

export interface Vehicle {
  id: string;
  stockNumber: string;
  year: number;
  make: string;
  model: string;
  trim: string;
  mileage: number;
  price: number;
  monthlyPayment?: number;
  bodyStyle: string;
  drivetrain: string;
  fuelEconomy: string;
  seats: number;
  color: string;
  condition: 'excellent' | 'good' | 'fair';
  isNew: boolean;
  specialNotes?: string;
  imageUrl?: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  type: 'appointment' | 'follow-up' | 'delivery' | 'reminder' | 'personal';
  customerId?: string;
  notes?: string;
  time?: string;
  endTime?: string;
}

export interface Todo {
  id: string;
  content: string;
  completed: boolean;
  pinned: boolean;
  dueDate?: string;
  priority: 'high' | 'medium' | 'low';
}

export interface SalesMetrics {
  carsSold: number;
  appointmentsSet: number;
  shownAppointments: number;
  pendingDeals: number;
  closedDeals: number;
  commission: number;
  goalProgress: number;
  monthlyGoal: number;
  grossProfit: number;
  closeRatio: number;
  followUpCompletion: number;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar?: string;
  dealershipName: string;
  accentColor: string;
  commissionRate?: number;
}

export type EventType = CalendarEvent['type'];
export type LeadTemp = FollowUp['leadTemp'];
export type FollowUpStatus = FollowUp['status'];
export type CustomerStatus = Customer['status'];
