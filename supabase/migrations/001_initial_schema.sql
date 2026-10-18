-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Events table
CREATE TABLE IF NOT EXISTS events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  subtitle TEXT,
  date_start TIMESTAMPTZ NOT NULL,
  date_end TIMESTAMPTZ,
  location TEXT NOT NULL,
  address TEXT,
  image_url TEXT,
  status TEXT NOT NULL DEFAULT 'UPCOMING' CHECK (status IN ('UPCOMING', 'FULLY_BOOKED', 'ENDED')),
  event_type TEXT CHECK (event_type IN ('festival', 'party', 'workshop', 'training', 'activity', 'class')),
  description TEXT,
  target_audience TEXT,
  program TEXT,
  about_teacher TEXT,
  guidelines TEXT,
  food_info TEXT,
  price_info TEXT,
  facilitator_ids TEXT[],
  start_time TEXT,
  end_time TEXT,
  is_published BOOLEAN DEFAULT false,
  add_to_menu BOOLEAN DEFAULT false,
  individually_or_with_someone TEXT,
  stripe_payment_link TEXT,
  marketing JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Registrations table
CREATE TABLE IF NOT EXISTS registrations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID REFERENCES events(id) ON DELETE CASCADE,
  event_name TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  gender TEXT,
  has_paid BOOLEAN DEFAULT false,
  amount_paid NUMERIC(10, 2) DEFAULT 0,
  ticket_type TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('confirmed', 'pending', 'cancelled')),
  message TEXT,
  registration_date TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Facilitators table
CREATE TABLE IF NOT EXISTS facilitators (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  role TEXT,
  bio TEXT,
  full_description TEXT,
  image_url TEXT,
  socials JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_events_status ON events(status);
CREATE INDEX IF NOT EXISTS idx_events_date_start ON events(date_start);
CREATE INDEX IF NOT EXISTS idx_events_is_published ON events(is_published);
CREATE INDEX IF NOT EXISTS idx_registrations_event_id ON registrations(event_id);
CREATE INDEX IF NOT EXISTS idx_registrations_email ON registrations(email);
CREATE INDEX IF NOT EXISTS idx_registrations_status ON registrations(status);

-- Row Level Security (RLS) Policies
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE facilitators ENABLE ROW LEVEL SECURITY;

-- Policies: Events - Public read, authenticated write
CREATE POLICY "Events are viewable by everyone" ON events
  FOR SELECT USING (true);

CREATE POLICY "Events are insertable by authenticated users" ON events
  FOR INSERT WITH CHECK (true); -- Adjust based on your auth setup

CREATE POLICY "Events are updatable by authenticated users" ON events
  FOR UPDATE USING (true); -- Adjust based on your auth setup

CREATE POLICY "Events are deletable by authenticated users" ON events
  FOR DELETE USING (true); -- Adjust based on your auth setup

-- Policies: Registrations - Public insert, authenticated read
CREATE POLICY "Registrations are insertable by everyone" ON registrations
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Registrations are viewable by authenticated users" ON registrations
  FOR SELECT USING (true); -- Adjust based on your auth setup

-- Policies: Facilitators - Public read, authenticated write
CREATE POLICY "Facilitators are viewable by everyone" ON facilitators
  FOR SELECT USING (true);

CREATE POLICY "Facilitators are insertable by authenticated users" ON facilitators
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Facilitators are updatable by authenticated users" ON facilitators
  FOR UPDATE USING (true);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers to automatically update updated_at
CREATE TRIGGER update_events_updated_at BEFORE UPDATE ON events
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_facilitators_updated_at BEFORE UPDATE ON facilitators
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();







