-- Create Sales Table
CREATE TABLE public.sales (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    customer_id UUID REFERENCES public.customers(id) ON DELETE CASCADE,
    vehicle_interest TEXT,
    sale_date DATE NOT NULL DEFAULT CURRENT_DATE,
    sale_price NUMERIC(10, 2) NOT NULL DEFAULT 0,
    commission NUMERIC(10, 2) NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'completed',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Turn on RLS
ALTER TABLE public.sales ENABLE ROW LEVEL SECURITY;

-- Allow users to manage their own sales
CREATE POLICY "Users can manage their own sales" ON public.sales
    FOR ALL USING (auth.uid() = user_id);

-- Explicitly allow insert
CREATE POLICY "Users can insert their own sales" ON public.sales
    FOR INSERT WITH CHECK (auth.uid() = user_id);
    
-- Update Follow Up complete enum (if needed, although it's text right now so it's fine)
