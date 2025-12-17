import { supabase } from '@/lib/supabase';
import { Event, EventStatus, EventType, TimeStatus, MarketingStatus } from '@/types';

export interface EventRow {
  id: string;
  title: string;
  subtitle?: string;
  date_start: string;
  date_end?: string;
  location: string;
  address?: string;
  image_url?: string;
  status: string;
  event_type?: string;
  category?: string;
  description?: string;
  target_audience?: string;
  program?: string;
  about_teacher?: string;
  guidelines?: string;
  food_info?: string;
  price_info?: string;
  facilitator_ids?: string[];
  start_time?: string;
  end_time?: string;
  is_published?: boolean;
  add_to_menu?: boolean;
  individually_or_with_someone?: string;
  stripe_payment_link?: string;
  stripe_product_id?: string;
  stripe_price_ids?: Record<string, string>;
  time_status?: string;
  marketing_status?: string;
  max_capacity?: number;
  marketing?: any;
  created_at?: string;
  updated_at?: string;
}

/**
 * Convert database row to Event type
 */
function rowToEvent(row: EventRow): Event {
  return {
    id: row.id,
    title: row.title,
    subtitle: row.subtitle || undefined,
    date: row.date_start,
    location: row.location,
    imageUrl: row.image_url || '',
    status: row.status as EventStatus,
    link: `/events/${row.id}`,
    type: row.event_type as EventType | undefined,
    category: row.category || undefined,
    description: row.description || undefined,
    targetAudience: row.target_audience || undefined,
    program: row.program || undefined,
    aboutTeacher: row.about_teacher || undefined,
    guidelines: row.guidelines || undefined,
    foodInfo: row.food_info || undefined,
    priceInfo: row.price_info || undefined,
    facilitatorIds: row.facilitator_ids || undefined,
    address: row.address || undefined,
    isPublished: row.is_published || false,
    addToMenu: row.add_to_menu || false,
    individuallyOrWithSomeone: row.individually_or_with_someone || undefined,
    stripePaymentLink: row.stripe_payment_link || undefined,
    stripeProductId: row.stripe_product_id || undefined,
    stripePriceIds: row.stripe_price_ids || undefined,
    startTime: row.start_time || undefined,
    endTime: row.end_time || undefined,
    timeStatus: row.time_status as TimeStatus | undefined,
    marketingStatus: row.marketing_status as MarketingStatus | undefined,
    maxCapacity: row.max_capacity,
    marketing: row.marketing || undefined,
  };
}

/**
 * Convert Event type to database row
 */
function eventToRow(event: Partial<Event>): Partial<EventRow> {
  return {
    title: event.title,
    subtitle: event.subtitle,
    date_start: event.date,
    date_end: undefined, // Can be calculated if needed
    location: event.location,
    address: event.address,
    image_url: event.imageUrl,
    status: event.status,
    event_type: event.type,
    category: event.category,
    description: event.description,
    target_audience: event.targetAudience,
    program: event.program,
    about_teacher: event.aboutTeacher,
    guidelines: event.guidelines,
    food_info: event.foodInfo,
    price_info: event.priceInfo,
    facilitator_ids: event.facilitatorIds,
    start_time: event.startTime,
    end_time: event.endTime,
    is_published: event.isPublished,
    add_to_menu: event.addToMenu,
    individually_or_with_someone: event.individuallyOrWithSomeone,
    stripe_payment_link: event.stripePaymentLink,
    stripe_product_id: event.stripeProductId,
    stripe_price_ids: event.stripePriceIds,
    time_status: event.timeStatus,
    marketing_status: event.marketingStatus,
    max_capacity: event.maxCapacity,
    marketing: event.marketing,
  };
}

/**
 * Get all events
 */
export async function getAllEvents(): Promise<Event[]> {
  if (!supabase) {
    console.warn('Supabase not configured, returning empty array');
    return [];
  }

  const { data, error } = await supabase
    .from('events')
    .select('*')
    .order('date_start', { ascending: true });

  if (error) {
    console.error('Error fetching events:', error);
    return [];
  }

  return (data || []).map(rowToEvent);
}

/**
 * Get event by ID
 */
export async function getEventById(id: string): Promise<Event | null> {
  if (!supabase) {
    console.warn('Supabase not configured');
    return null;
  }

  const { data, error } = await supabase
    .from('events')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    console.error('Error fetching event:', error);
    return null;
  }

  return data ? rowToEvent(data as EventRow) : null;
}

/**
 * Create a new event
 */
export async function createEvent(event: Omit<Event, 'id' | 'link'>): Promise<Event | null> {
  if (!supabase) {
    throw new Error('Supabase is not configured');
  }

  const row = eventToRow(event);
  const { data, error } = await supabase
    .from('events')
    .insert(row)
    .select()
    .single();

  if (error) {
    console.error('Error creating event:', error);
    throw new Error(`Failed to create event: ${error.message}`);
  }

  return data ? rowToEvent(data as EventRow) : null;
}

/**
 * Update an event
 */
export async function updateEvent(
  id: string,
  updates: Partial<Event>
): Promise<Event | null> {
  if (!supabase) {
    throw new Error('Supabase is not configured');
  }

  const row = eventToRow(updates);
  const { data, error } = await supabase
    .from('events')
    .update(row)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating event:', error);
    throw new Error(`Failed to update event: ${error.message}`);
  }

  return data ? rowToEvent(data as EventRow) : null;
}

/**
 * Delete an event
 */
export async function deleteEvent(id: string): Promise<void> {
  if (!supabase) {
    throw new Error('Supabase is not configured');
  }

  const { error } = await supabase
    .from('events')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting event:', error);
    throw new Error(`Failed to delete event: ${error.message}`);
  }
}



