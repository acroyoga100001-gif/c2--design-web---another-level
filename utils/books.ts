import { supabase } from '@/lib/supabase';
import { Book, BookContent } from '@/types';

export interface CreateBookData {
  userEmail: string;
  title: string;
  description?: string;
  content: BookContent;
  aiGenerated: boolean;
}

/**
 * Crear un nuevo libro
 */
export async function createBook(data: CreateBookData): Promise<Book> {
  if (!supabase) {
    throw new Error('Supabase is not configured');
  }

  const { data: book, error } = await supabase
    .from('books')
    .insert({
      user_email: data.userEmail,
      title: data.title,
      description: data.description,
      content: data.content,
      ai_generated: data.aiGenerated,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create book: ${error.message}`);
  }

  return {
    id: book.id,
    userId: book.user_id,
    userEmail: book.user_email,
    title: book.title,
    description: book.description,
    coverImageUrl: book.cover_image_url,
    content: book.content,
    status: book.status,
    aiGenerated: book.ai_generated,
    createdAt: book.created_at,
    updatedAt: book.updated_at,
  };
}

/**
 * Obtener libro por ID
 */
export async function getBookById(id: string): Promise<Book | null> {
  if (!supabase) {
    return null;
  }

  const { data, error } = await supabase
    .from('books')
    .select('*')
    .eq('id', id)
    .single();

  if (error || !data) {
    return null;
  }

  return {
    id: data.id,
    userId: data.user_id,
    userEmail: data.user_email,
    title: data.title,
    description: data.description,
    coverImageUrl: data.cover_image_url,
    content: data.content,
    status: data.status,
    aiGenerated: data.ai_generated,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  };
}

/**
 * Obtener libros de un usuario
 */
export async function getUserBooks(userEmail: string): Promise<Book[]> {
  if (!supabase) {
    return [];
  }

  const { data, error } = await supabase
    .from('books')
    .select('*')
    .eq('user_email', userEmail)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching user books:', error);
    return [];
  }

  return (data || []).map((row) => ({
    id: row.id,
    userId: row.user_id,
    userEmail: row.user_email,
    title: row.title,
    description: row.description,
    coverImageUrl: row.cover_image_url,
    content: row.content,
    status: row.status,
    aiGenerated: row.ai_generated,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));
}

/**
 * Actualizar libro
 */
export async function updateBook(
  id: string,
  updates: Partial<Pick<Book, 'title' | 'description' | 'content' | 'status' | 'coverImageUrl'>>
): Promise<Book | null> {
  if (!supabase) {
    throw new Error('Supabase is not configured');
  }

  const updateData: any = {};
  if (updates.title !== undefined) updateData.title = updates.title;
  if (updates.description !== undefined) updateData.description = updates.description;
  if (updates.content !== undefined) updateData.content = updates.content;
  if (updates.status !== undefined) updateData.status = updates.status;
  if (updates.coverImageUrl !== undefined) updateData.cover_image_url = updates.coverImageUrl;

  const { data, error } = await supabase
    .from('books')
    .update(updateData)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update book: ${error.message}`);
  }

  if (!data) return null;

  return {
    id: data.id,
    userId: data.user_id,
    userEmail: data.user_email,
    title: data.title,
    description: data.description,
    coverImageUrl: data.cover_image_url,
    content: data.content,
    status: data.status,
    aiGenerated: data.ai_generated,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  };
}

/**
 * Verificar si un usuario tiene suscripción activa
 */
export async function checkSubscriptionStatus(userEmail: string): Promise<boolean> {
  if (!supabase) {
    return false;
  }

  const { data } = await supabase
    .from('subscriptions')
    .select('status, current_period_end')
    .eq('user_email', userEmail)
    .eq('status', 'active')
    .single();

  if (!data) {
    return false;
  }
  
  // Verificar que no esté expirada
  return new Date(data.current_period_end) > new Date();
}






