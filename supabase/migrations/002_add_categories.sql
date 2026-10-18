-- Migration: Add category field to events table
-- This migration adds support for event categories

-- Add category column to events table
ALTER TABLE events 
ADD COLUMN IF NOT EXISTS category TEXT;

-- Add max_capacity column for tracking participant limits
ALTER TABLE events 
ADD COLUMN IF NOT EXISTS max_capacity INTEGER;

-- Add time_status column (automatically calculated)
ALTER TABLE events 
ADD COLUMN IF NOT EXISTS time_status TEXT CHECK (time_status IN ('UPCOMING', 'ONGOING', 'ENDED'));

-- Add marketing_status column (suggested by system, editable by admin)
ALTER TABLE events 
ADD COLUMN IF NOT EXISTS marketing_status TEXT CHECK (marketing_status IN ('AVAILABLE', 'FEW SPOTS LEFT', '10 SPOTS LEFT', '6 SPOTS LEFT', '4 SPOTS LEFT', '2 SPOTS LEFT', 'FULLY BOOKED'));

-- Add field_edit_status JSONB column for tracking field edits
ALTER TABLE events 
ADD COLUMN IF NOT EXISTS field_edit_status JSONB DEFAULT '{}';

-- Update existing status constraint to include ONGOING
ALTER TABLE events 
DROP CONSTRAINT IF EXISTS events_status_check;

ALTER TABLE events 
ADD CONSTRAINT events_status_check 
CHECK (status IN ('UPCOMING', 'ONGOING', 'FULLY_BOOKED', 'ENDED'));

-- Create index for category
CREATE INDEX IF NOT EXISTS idx_events_category ON events(category);

-- Create index for time_status
CREATE INDEX IF NOT EXISTS idx_events_time_status ON events(time_status);

-- Create index for marketing_status
CREATE INDEX IF NOT EXISTS idx_events_marketing_status ON events(marketing_status);








