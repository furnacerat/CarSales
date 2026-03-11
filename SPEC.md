# SalesDrive CRM - Technical Specification

## Project Overview
- **Project Name**: SalesDrive CRM
- **Type**: Premium Web Application (CRM for Car Salespeople)
- **Core Functionality**: Personal sales command center with customer management, follow-up tracking, vehicle matching, and performance analytics
- **Target Users**: Individual car salespeople at dealerships

## UI/UX Specification

### Layout Structure
- **Desktop**: Fixed sidebar navigation (280px width) with main content area
- **Mobile**: Bottom navigation bar with 6 tabs, drawer menu for additional options
- **Responsive Breakpoints**:
  - Mobile: < 768px
  - Tablet: 768px - 1024px
  - Desktop: > 1024px

### Visual Design

#### Color Palette
- **Background Primary**: #0a0a0f (near black)
- **Background Secondary**: #12121a (dark charcoal)
- **Background Tertiary**: #1a1a24 (card backgrounds)
- **Surface**: #1e1e2a (elevated surfaces)
- **Border**: #2a2a3a (subtle borders)
- **Text Primary**: #ffffff
- **Text Secondary**: #a0a0b0
- **Text Muted**: #606070
- **Accent Primary**: #00d4ff (electric cyan/blue)
- **Accent Glow**: rgba(0, 212, 255, 0.3)
- **Success**: #10b981 (emerald)
- **Warning**: #f59e0b (amber)
- **Error**: #ef4444 (red)
- **Hot Lead**: #ff6b6b
- **Warm Lead**: #fbbf24
- **Cold Lead**: #60a5fa

#### Typography
- **Font Family**: "Outfit" (headings), "DM Sans" (body)
- **Headings**:
  - H1: 32px, 700 weight
  - H2: 24px, 600 weight
  - H3: 18px, 600 weight
- **Body**: 14px, 400 weight
- **Small**: 12px, 400 weight

#### Spacing System
- Base unit: 4px
- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64px
- Card padding: 24px
- Section gaps: 32px
- Component gaps: 16px

#### Visual Effects
- **Card shadows**: 0 4px 24px rgba(0, 0, 0, 0.4)
- **Glow effects**: box-shadow with accent color at 20% opacity
- **Glassmorphism**: backdrop-blur-xl with semi-transparent backgrounds
- **Border radius**: 12px (cards), 8px (buttons), 6px (inputs)
- **Transitions**: 200ms ease-out for all interactive elements
- **Hover states**: Slight lift (translateY -2px) + glow effect

### Components

#### Sidebar (Desktop)
- Logo with electric blue accent
- Navigation items with icons
- Active state: accent color background glow
- Hover: subtle background change
- User profile section at bottom

#### Bottom Navigation (Mobile)
- 6 icon buttons with labels
- Active: filled icon with accent color
- Safe area padding for iOS

#### Cards
- Dark glass effect with subtle border
- Rounded corners (12px)
- Hover: slight elevation + border glow
- Header with title and optional actions

#### Buttons
- Primary: Accent color with glow
- Secondary: Outlined with border
- Ghost: Text only with hover background
- States: default, hover, active, disabled

#### Inputs
- Dark background (#1a1a24)
- Subtle border
- Focus: accent color border + glow
- Labels above inputs

#### Badges/Tags
- Pill shape (full rounded)
- Color-coded by type
- Small text (12px)

#### Calendar
- Grid layout for month view
- Event dots with color coding
- Selected day: accent highlight
- Today: ring indicator

#### Modal/Side Panel
- Glassmorphism backdrop
- Slide-in animation
- Close button + escape key

## Functionality Specification

### Phase 1: App Shell & Navigation
- Next.js 14+ with App Router
- TypeScript throughout
- Tailwind CSS for styling
- Sidebar navigation component
- Bottom nav for mobile
- Page routing structure
- Layout wrapper with providers

### Phase 2: Dashboard

#### A. Calendar Component
- Monthly view with day grid
- Week view option
- Click day to open event modal
- Event types with colors:
  - Appointment: #00d4ff (cyan)
  - Follow-up: #fbbf24 (amber)
  - Delivery: #10b981 (green)
  - Reminder: #a78bfa (purple)
  - Personal: #f472b6 (pink)
- Add/edit events via modal
- Events stored in state (demo data)

#### B. Sales Snapshot Cards
- 7 KPI cards in grid:
  - Cars Sold (this month)
  - Appointments Set
  - Shown Appointments
  - Pending Deals
  - Closed Deals
  - Est. Commission
  - Goal Progress (progress bar)
- Animated number counters
- Trend indicators (up/down arrows)
- Premium card design with icons

#### C. Todo List
- Add new task input
- Task list with checkboxes
- Pin/unpin functionality
- Delete task
- Completed state styling
- Priority indicator
- Drag handle for reordering

#### D. Daily Focus Section
- Today's appointments list
- Overdue follow-ups count
- Hot leads highlight
- Tasks due today count
- Quick action buttons

### Data Models (TypeScript Interfaces)

```typescript
interface Customer {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  preferredContact: 'phone' | 'text' | 'email' | 'in-person';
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

interface Note {
  id: string;
  content: string;
  createdAt: string;
}

interface FollowUp {
  id: string;
  customerId: string;
  customerName: string;
  vehicleInterest?: string;
  lastContactDate: string;
  nextContactDate: string;
  leadTemp: 'hot' | 'warm' | 'cold';
  source: string;
  communicationType: 'text' | 'call' | 'email' | 'in-person';
  reason: string;
  notes?: string;
  status: 'pending' | 'completed' | 'no-response' | 'sold' | 'lost';
}

interface Vehicle {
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
}

interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  type: 'appointment' | 'follow-up' | 'delivery' | 'reminder' | 'personal';
  customerId?: string;
  notes?: string;
  time?: string;
}

interface Todo {
  id: string;
  content: string;
  completed: boolean;
  pinned: boolean;
  dueDate?: string;
}

interface SalesMetrics {
  carsSold: number;
  appointmentsSet: number;
  shownAppointments: number;
  pendingDeals: number;
  closedDeals: number;
  commission: number;
  goalProgress: number;
  monthlyGoal: number;
}
```

## Acceptance Criteria

### Phase 1
- [ ] App builds without errors
- [ ] All 6 pages route correctly
- [ ] Sidebar shows on desktop
- [ ] Bottom nav shows on mobile
- [ ] Navigation highlights active page
- [ ] Responsive layout works at all breakpoints

### Phase 2
- [ ] Calendar displays current month
- [ ] Can click day to add event
- [ ] Events display on correct days with color coding
- [ ] Sales snapshot cards show with mock data
- [ ] Todo list allows add/delete/toggle/pin
- [ ] Daily focus shows today's items
- [ ] All animations smooth (60fps)
- [ ] Dark theme consistent throughout
