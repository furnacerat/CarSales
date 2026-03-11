-- Enable UUID extension if not already enabled
create extension if not exists "uuid-ossp";

-- 1. Profiles Table (Extends auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  name text,
  dealership_name text,
  phone text,
  accent_color text default '#3b82f6',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Note: To automatically create a profile when a user signs up, we need a trigger.
create function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, name, dealership_name)
  values (new.id, split_part(new.email, '@', 1), 'My Dealership');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. Customers Table
create table public.customers (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  full_name text not null,
  phone text,
  email text,
  preferred_contact text,
  vehicles_interested text[],
  trade_in_info text,
  budget_range text,
  payment_goal text,
  spouse_name text,
  family_notes text,
  hobbies text,
  work text,
  life_notes text,
  birthday text,
  reason_for_buying text,
  objections text,
  status text check (status in ('hot', 'warm', 'cold')),
  last_visit_date timestamp with time zone,
  next_follow_up timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Notes Table (Linked to Customers)
create table public.notes (
  id uuid default gen_random_uuid() primary key,
  customer_id uuid references public.customers(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. Vehicles Table (Inventory)
create table public.vehicles (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  stock_number text,
  year integer,
  make text,
  model text,
  trim text,
  mileage integer,
  price numeric,
  monthly_payment numeric,
  body_style text,
  drivetrain text,
  fuel_economy text,
  seats integer,
  color text,
  condition text check (condition in ('excellent', 'good', 'fair')),
  is_new boolean,
  special_notes text,
  image_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 5. Follow-Ups Table
create table public.follow_ups (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  customer_id uuid references public.customers(id) on delete cascade not null,
  customer_name text,
  vehicle_interest text,
  last_contact_date timestamp with time zone,
  next_contact_date timestamp with time zone,
  lead_temp text check (lead_temp in ('hot', 'warm', 'cold')),
  source text,
  communication_type text check (communication_type in ('text', 'call', 'email', 'in-person', 'phone')),
  reason text,
  notes text,
  status text check (status in ('pending', 'completed', 'no-response', 'sold', 'lost')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 6. Events Table (Calendar)
create table public.events (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  date text not null, -- Storing as YYYY-MM-DD string as used in the UI
  time text,
  end_time text,
  type text check (type in ('appointment', 'follow-up', 'delivery', 'reminder', 'personal')),
  customer_id uuid references public.customers(id) on delete cascade,
  notes text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 7. Todos Table
create table public.todos (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  content text not null,
  completed boolean default false,
  pinned boolean default false,
  due_date timestamp with time zone,
  priority text check (priority in ('high', 'medium', 'low')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.customers enable row level security;
alter table public.notes enable row level security;
alter table public.vehicles enable row level security;
alter table public.follow_ups enable row level security;
alter table public.events enable row level security;
alter table public.todos enable row level security;

-- Create Policies (Users can only see/edit their own data)
create policy "Users can view own profile" on public.profiles for select using ( auth.uid() = id );
create policy "Users can update own profile" on public.profiles for update using ( auth.uid() = id );

create policy "Users can view own customers" on public.customers for select using ( auth.uid() = user_id );
create policy "Users can modify own customers" on public.customers for all using ( auth.uid() = user_id );

create policy "Users can view own notes" on public.notes for select using ( auth.uid() = user_id );
create policy "Users can modify own notes" on public.notes for all using ( auth.uid() = user_id );

create policy "Users can view own vehicles" on public.vehicles for select using ( auth.uid() = user_id );
create policy "Users can modify own vehicles" on public.vehicles for all using ( auth.uid() = user_id );

create policy "Users can view own follow_ups" on public.follow_ups for select using ( auth.uid() = user_id );
create policy "Users can modify own follow_ups" on public.follow_ups for all using ( auth.uid() = user_id );

create policy "Users can view own events" on public.events for select using ( auth.uid() = user_id );
create policy "Users can modify own events" on public.events for all using ( auth.uid() = user_id );

create policy "Users can view own todos" on public.todos for select using ( auth.uid() = user_id );
create policy "Users can modify own todos" on public.todos for all using ( auth.uid() = user_id );
