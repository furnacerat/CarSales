'use server';

import { createClient } from '@/lib/supabase/server';
import { Customer, Vehicle, CalendarEvent, Todo, FollowUp, UserProfile, Note, Sale } from '@/types';
import { revalidatePath } from 'next/cache';

// --- Profiles ---
export async function getProfile(): Promise<UserProfile | null> {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

    if (error || !data) {
        // Return a default profile so settings page UI doesn't break
        return {
            id: user.id,
            name: user.user_metadata?.name || '',
            email: user.email || '',
            phone: '',
            dealershipName: '',
            accentColor: '#3b82f6',
            commissionRate: undefined,
        };
    }
    return {
        id: data.id,
        name: data.name || '',
        email: user.email || '',
        phone: data.phone || '',
        dealershipName: data.dealership_name || '',
        accentColor: data.accent_color || '#3b82f6',
        commissionRate: data.commission_rate ? Number(data.commission_rate) : undefined,
    };
}

export async function updateProfileSettings(settings: Partial<UserProfile>) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { error } = await supabase
        .from('profiles')
        .upsert({
            id: user.id,
            name: settings.name,
            dealership_name: settings.dealershipName,
            phone: settings.phone,
            accent_color: settings.accentColor,
            commission_rate: settings.commissionRate,
            updated_at: new Date().toISOString()
        });

    if (error) throw new Error(error.message);
    revalidatePath('/', 'layout');
}

// --- Customers & Notes ---
export async function getCustomers(): Promise<Customer[]> {
    const supabase = await createClient();

    // We specify the types here to match the UI contracts
    const { data: customersData, error: customersError } = await supabase
        .from('customers')
        .select('*, notes(*)');

    if (customersError || !customersData) return [];

    return customersData.map(c => ({
        id: c.id,
        fullName: c.full_name,
        phone: c.phone || '',
        email: c.email || '',
        preferredContact: c.preferred_contact as any,
        vehiclesInterested: c.vehicles_interested || [],
        tradeInInfo: c.trade_in_info || undefined,
        budgetRange: c.budget_range || '',
        paymentGoal: c.payment_goal || undefined,
        spouseName: c.spouse_name || undefined,
        familyNotes: c.family_notes || undefined,
        hobbies: c.hobbies || undefined,
        work: c.work || undefined,
        lifeNotes: c.life_notes || undefined,
        birthday: c.birthday || undefined,
        reasonForBuying: c.reason_for_buying || undefined,
        objections: c.objections || undefined,
        status: c.status as any,
        lastVisitDate: c.last_visit_date || undefined,
        nextFollowUp: c.next_follow_up || undefined,
        notes: (c.notes || []).map((n: any) => ({
            id: n.id,
            content: n.content,
            createdAt: n.created_at,
        })),
        createdAt: c.created_at,
    }));
}

export async function getCustomer(id: string): Promise<Customer | null> {
    const supabase = await createClient();
    const { data: c, error } = await supabase
        .from('customers')
        .select('*, notes(*)')
        .eq('id', id)
        .single();

    if (error || !c) return null;

    return {
        id: c.id,
        fullName: c.full_name,
        phone: c.phone || '',
        email: c.email || '',
        preferredContact: c.preferred_contact as any,
        vehiclesInterested: c.vehicles_interested || [],
        tradeInInfo: c.trade_in_info || undefined,
        budgetRange: c.budget_range || '',
        paymentGoal: c.payment_goal || undefined,
        spouseName: c.spouse_name || undefined,
        familyNotes: c.family_notes || undefined,
        hobbies: c.hobbies || undefined,
        work: c.work || undefined,
        lifeNotes: c.life_notes || undefined,
        birthday: c.birthday || undefined,
        reasonForBuying: c.reason_for_buying || undefined,
        objections: c.objections || undefined,
        status: c.status as any,
        lastVisitDate: c.last_visit_date || undefined,
        nextFollowUp: c.next_follow_up || undefined,
        notes: (c.notes || []).map((n: any) => ({
            id: n.id,
            content: n.content,
            createdAt: n.created_at,
        })).sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()), // Newest first
        createdAt: c.created_at,
    };
}

export async function addCustomerNote(customerId: string, content: string) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { error } = await supabase
        .from('notes')
        .insert({
            customer_id: customerId,
            user_id: user.id,
            content,
        });

    if (error) throw new Error(error.message);
    revalidatePath(`/customers/${customerId}`);
}

export async function addCustomer(customer: Partial<Customer>) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { error } = await supabase
        .from('customers')
        .insert({
            user_id: user.id,
            full_name: customer.fullName,
            phone: customer.phone,
            email: customer.email,
            preferred_contact: customer.preferredContact,
            vehicles_interested: customer.vehiclesInterested,
            trade_in_info: customer.tradeInInfo,
            budget_range: customer.budgetRange,
            status: customer.status || 'warm'
        });

    if (error) throw new Error(error.message);
    revalidatePath('/customers');
}

// --- Sales ---
export async function getSales(): Promise<Sale[]> {
    const supabase = await createClient();
    const { data, error } = await supabase.from('sales').select('*');
    if (error || !data) return [];

    return data.map(s => ({
        id: s.id,
        userId: s.user_id,
        customerId: s.customer_id,
        vehicleInterest: s.vehicle_interest || undefined,
        saleDate: s.sale_date,
        salePrice: Number(s.sale_price) || 0,
        commission: Number(s.commission) || 0,
        status: s.status,
    }));
}

export async function addSale(sale: Partial<Sale>) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { error } = await supabase.from('sales').insert({
        user_id: user.id,
        customer_id: sale.customerId,
        vehicle_interest: sale.vehicleInterest,
        sale_date: sale.saleDate || new Date().toISOString().split('T')[0],
        sale_price: sale.salePrice || 0,
        commission: sale.commission || 0,
        status: 'completed'
    });

    if (error) throw new Error(error.message);
    revalidatePath('/customers');
    revalidatePath('/scoreboard');
}


// --- Vehicles ---
export async function getVehicles(): Promise<Vehicle[]> {
    const supabase = await createClient();
    const { data, error } = await supabase.from('vehicles').select('*');
    if (error || !data) return [];

    return data.map(v => ({
        id: v.id,
        stockNumber: v.stock_number || '',
        year: v.year || new Date().getFullYear(),
        make: v.make || '',
        model: v.model || '',
        trim: v.trim || '',
        mileage: v.mileage || 0,
        price: v.price || 0,
        monthlyPayment: v.monthly_payment || undefined,
        bodyStyle: v.body_style || '',
        drivetrain: v.drivetrain || '',
        fuelEconomy: v.fuel_economy || '',
        seats: v.seats || 5,
        color: v.color || '',
        condition: v.condition as any,
        isNew: v.is_new || false,
        specialNotes: v.special_notes || undefined,
        imageUrl: v.image_url || undefined,
    }));
}

export async function addVehiclesBulk(vehicles: Partial<Vehicle>[]) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const formattedVehicles = vehicles.map(v => ({
        user_id: user.id,
        stock_number: v.stockNumber || Math.random().toString(36).substr(2, 9).toUpperCase(),
        year: v.year,
        make: v.make,
        model: v.model,
        trim: v.trim,
        mileage: v.mileage,
        price: v.price,
        monthly_payment: v.monthlyPayment,
        body_style: v.bodyStyle,
        drivetrain: v.drivetrain,
        fuel_economy: v.fuelEconomy,
        seats: v.seats,
        color: v.color,
        condition: v.condition || 'good',
        is_new: v.isNew || false,
        special_notes: v.specialNotes,
        image_url: v.imageUrl,
    }));

    const { error } = await supabase.from('vehicles').insert(formattedVehicles);
    if (error) throw new Error(error.message);
    revalidatePath('/cars');
}

// --- Follow-ups ---
export async function getFollowUps(): Promise<FollowUp[]> {
    const supabase = await createClient();
    const { data, error } = await supabase.from('follow_ups').select('*');
    if (error || !data) return [];

    return data.map(f => ({
        id: f.id,
        customerId: f.customer_id,
        customerName: f.customer_name || '',
        vehicleInterest: f.vehicle_interest || undefined,
        lastContactDate: f.last_contact_date ? new Date(f.last_contact_date).toISOString().split('T')[0] : '',
        nextContactDate: f.next_contact_date ? new Date(f.next_contact_date).toISOString().split('T')[0] : '',
        leadTemp: f.lead_temp as any,
        source: f.source || '',
        communicationType: f.communication_type as any,
        reason: f.reason || '',
        notes: f.notes || undefined,
        status: f.status as any,
    }));
}

export async function updateFollowUp(id: string, updates: Partial<FollowUp>) {
    const supabase = await createClient();

    // Map TS properties back to DB schema
    const dbUpdates: any = {};
    if (updates.status) dbUpdates.status = updates.status;
    if (updates.notes) dbUpdates.notes = updates.notes;

    const { error } = await supabase.from('follow_ups').update(dbUpdates).eq('id', id);
    if (error) throw new Error(error.message);
    revalidatePath('/followups');
}

export async function addFollowUp(followUp: Partial<FollowUp>) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { error } = await supabase.from('follow_ups').insert({
        user_id: user.id,
        customer_id: followUp.customerId,
        customer_name: followUp.customerName,
        vehicle_interest: followUp.vehicleInterest,
        last_contact_date: followUp.lastContactDate || new Date().toISOString().split('T')[0],
        next_contact_date: followUp.nextContactDate,
        lead_temp: followUp.leadTemp || 'warm',
        source: followUp.source || 'Manual',
        communication_type: followUp.communicationType || 'phone',
        reason: followUp.reason,
        notes: followUp.notes,
        status: 'pending'
    });

    if (error) throw new Error(error.message);
    revalidatePath('/followups');
}


// --- Calendar Events ---
export async function getEvents(): Promise<CalendarEvent[]> {
    const supabase = await createClient();
    const { data, error } = await supabase.from('events').select('*');
    if (error || !data) return [];

    return data.map(e => ({
        id: e.id,
        title: e.title,
        date: e.date,
        type: e.type as any,
        customerId: e.customer_id || undefined,
        notes: e.notes || undefined,
        time: e.time || undefined,
        endTime: e.end_time || undefined,
    }));
}

export async function addEvent(event: Omit<CalendarEvent, 'id'>) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { error } = await supabase.from('events').insert({
        user_id: user.id,
        title: event.title,
        date: event.date,
        type: event.type,
        time: event.time,
        end_time: event.endTime,
        notes: event.notes
    });

    if (error) throw new Error(error.message);
    revalidatePath('/');
}

// --- Todos ---
export async function getTodos(): Promise<Todo[]> {
    const supabase = await createClient();
    const { data, error } = await supabase.from('todos').select('*');
    if (error || !data) return [];

    return data.map(t => ({
        id: t.id,
        content: t.content,
        completed: t.completed || false,
        pinned: t.pinned || false,
        dueDate: t.due_date || undefined,
        priority: t.priority as any || 'medium',
    }));
}

export async function addTodo(content: string, priority: 'high' | 'medium' | 'low' = 'medium') {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { error } = await supabase.from('todos').insert({
        user_id: user.id,
        content,
        priority
    });

    if (error) throw new Error(error.message);
    revalidatePath('/');
}

export async function toggleTodoState(id: string, completed: boolean) {
    const supabase = await createClient();
    const { error } = await supabase.from('todos').update({ completed }).eq('id', id);
    if (error) throw new Error(error.message);
    revalidatePath('/');
}

export async function toggleTodoPin(id: string, pinned: boolean) {
    const supabase = await createClient();
    const { error } = await supabase.from('todos').update({ pinned }).eq('id', id);
    if (error) throw new Error(error.message);
    revalidatePath('/');
}

export async function deleteTodo(id: string) {
    const supabase = await createClient();
    const { error } = await supabase.from('todos').delete().eq('id', id);
    if (error) throw new Error(error.message);
    revalidatePath('/');
}
