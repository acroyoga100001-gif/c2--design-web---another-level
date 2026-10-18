-- ============================================
-- Migration: Books and Subscriptions
-- ============================================
-- This migration adds tables for:
-- 1. Books (AI-generated books)
-- 2. Subscriptions (Stripe subscriptions)
-- 3. AI Usage tracking

-- ============================================
-- Books Table
-- ============================================
CREATE TABLE IF NOT EXISTS books (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID, -- Si implementas autenticación en el futuro
  user_email TEXT NOT NULL, -- Email del creador
  title TEXT NOT NULL,
  description TEXT,
  cover_image_url TEXT,
  content JSONB, -- Contenido del libro (capítulos, páginas, etc.)
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  ai_generated BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- Subscriptions Table
-- ============================================
CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_email TEXT NOT NULL,
  stripe_subscription_id TEXT UNIQUE,
  stripe_customer_id TEXT,
  status TEXT NOT NULL CHECK (status IN ('active', 'canceled', 'past_due', 'trialing', 'incomplete', 'incomplete_expired')),
  plan_type TEXT NOT NULL CHECK (plan_type IN ('monthly', 'yearly')),
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  cancel_at_period_end BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- AI Usage Tracking Table
-- ============================================
CREATE TABLE IF NOT EXISTS ai_usage (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_email TEXT NOT NULL,
  book_id UUID REFERENCES books(id) ON DELETE CASCADE,
  usage_type TEXT NOT NULL CHECK (usage_type IN ('text_generation', 'image_generation', 'book_creation')),
  tokens_used INTEGER DEFAULT 0,
  cost NUMERIC(10, 4) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- Payments Table (for event registrations)
-- ============================================
CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  registration_id UUID REFERENCES registrations(id) ON DELETE SET NULL,
  stripe_payment_intent_id TEXT UNIQUE,
  stripe_checkout_session_id TEXT,
  amount NUMERIC(10, 2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'nok',
  status TEXT NOT NULL CHECK (status IN ('pending', 'succeeded', 'failed', 'canceled', 'refunded')),
  payment_method TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- Indexes for Performance
-- ============================================
CREATE INDEX IF NOT EXISTS idx_books_user_email ON books(user_email);
CREATE INDEX IF NOT EXISTS idx_books_status ON books(status);
CREATE INDEX IF NOT EXISTS idx_books_created_at ON books(created_at);

CREATE INDEX IF NOT EXISTS idx_subscriptions_user_email ON subscriptions(user_email);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON subscriptions(status);
CREATE INDEX IF NOT EXISTS idx_subscriptions_stripe_subscription_id ON subscriptions(stripe_subscription_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_stripe_customer_id ON subscriptions(stripe_customer_id);

CREATE INDEX IF NOT EXISTS idx_ai_usage_user_email ON ai_usage(user_email);
CREATE INDEX IF NOT EXISTS idx_ai_usage_book_id ON ai_usage(book_id);
CREATE INDEX IF NOT EXISTS idx_ai_usage_created_at ON ai_usage(created_at);

CREATE INDEX IF NOT EXISTS idx_payments_registration_id ON payments(registration_id);
CREATE INDEX IF NOT EXISTS idx_payments_stripe_payment_intent_id ON payments(stripe_payment_intent_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);

-- ============================================
-- Add payment fields to registrations table
-- ============================================
ALTER TABLE registrations 
  ADD COLUMN IF NOT EXISTS stripe_checkout_session_id TEXT,
  ADD COLUMN IF NOT EXISTS payment_id UUID REFERENCES payments(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_registrations_stripe_checkout_session_id ON registrations(stripe_checkout_session_id);

-- ============================================
-- Row Level Security (RLS) Policies
-- ============================================
ALTER TABLE books ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- Books: Public read for published, users can manage their own
CREATE POLICY "Books are viewable by everyone" ON books
  FOR SELECT USING (status = 'published' OR true); -- Ajustar según tu sistema de auth

CREATE POLICY "Books are insertable by everyone" ON books
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Books are updatable by owner" ON books
  FOR UPDATE USING (true); -- Ajustar según tu sistema de auth

CREATE POLICY "Books are deletable by owner" ON books
  FOR DELETE USING (true); -- Ajustar según tu sistema de auth

-- Subscriptions: Users can view their own
CREATE POLICY "Subscriptions are viewable by owner" ON subscriptions
  FOR SELECT USING (true); -- Ajustar según tu sistema de auth

CREATE POLICY "Subscriptions are insertable by service" ON subscriptions
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Subscriptions are updatable by service" ON subscriptions
  FOR UPDATE USING (true);

-- AI Usage: Users can view their own
CREATE POLICY "AI usage is viewable by owner" ON ai_usage
  FOR SELECT USING (true); -- Ajustar según tu sistema de auth

CREATE POLICY "AI usage is insertable by service" ON ai_usage
  FOR INSERT WITH CHECK (true);

-- Payments: Users can view their own
CREATE POLICY "Payments are viewable by owner" ON payments
  FOR SELECT USING (true); -- Ajustar según tu sistema de auth

CREATE POLICY "Payments are insertable by service" ON payments
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Payments are updatable by service" ON payments
  FOR UPDATE USING (true);

-- ============================================
-- Functions and Triggers
-- ============================================

-- Update updated_at timestamp for books
CREATE TRIGGER update_books_updated_at BEFORE UPDATE ON books
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Update updated_at timestamp for subscriptions
CREATE TRIGGER update_subscriptions_updated_at BEFORE UPDATE ON subscriptions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Update updated_at timestamp for payments
CREATE TRIGGER update_payments_updated_at BEFORE UPDATE ON payments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();






