/**
 * EVENT CATEGORIES SYSTEM
 * 
 * This file stores all event categories that can be used when creating/editing events.
 * Categories are stored in code for optimization and can be dynamically updated by admins.
 * 
 * When a new category is added via the admin panel, it should be saved here.
 */

export type EventCategory = 
  | 'FESTIVAL'
  | 'PARTY'
  | 'WORKSHOP'
  | 'ACTIVIDAD'
  | 'TRAINING'
  | 'CLASS'
  | 'PRIVATE SESSION'
  | string; // Allow custom categories

export interface CategoryInfo {
  id: string;
  name: EventCategory;
  displayName: string;
  description?: string;
  createdAt?: string;
}

// Initial categories
const INITIAL_CATEGORIES: CategoryInfo[] = [
  {
    id: 'festival',
    name: 'FESTIVAL',
    displayName: 'Festival',
    description: 'Multi-day events with multiple activities'
  },
  {
    id: 'party',
    name: 'PARTY',
    displayName: 'Party',
    description: 'Social and connection events'
  },
  {
    id: 'workshop',
    name: 'WORKSHOP',
    displayName: 'Workshop',
    description: 'Educational and experiential workshops'
  },
  {
    id: 'actividad',
    name: 'ACTIVIDAD',
    displayName: 'Activity',
    description: 'Group activities and experiences'
  },
  {
    id: 'training',
    name: 'TRAINING',
    displayName: 'Training',
    description: 'Training and certification programs'
  },
  {
    id: 'class',
    name: 'CLASS',
    displayName: 'Class',
    description: 'Regular classes and educational sessions'
  },
  {
    id: 'private-session',
    name: 'PRIVATE SESSION',
    displayName: 'Private Session',
    description: 'Individual and personalized sessions'
  },
  {
    id: 'parties',
    name: 'PARTIES',
    displayName: 'Party',
    description: 'Social and connection events'
  },
  {
    id: 'workshops',
    name: 'WORKSHOPS',
    displayName: 'Workshop',
    description: 'Educational and experiential workshops'
  },
  {
    id: 'activity',
    name: 'ACTIVITY',
    displayName: 'Activity',
    description: 'Group activities and experiences'
  },
  {
    id: 'classes',
    name: 'CLASSES',
    displayName: 'Classes',
    description: 'Regular classes and educational sessions'
  },
  {
    id: 'private-sessions',
    name: 'PRIVATE SESSIONS',
    displayName: 'Private Sessions',
    description: 'Individual and personalized sessions'
  }
];

// Load categories from localStorage or use initial
export const getCategories = (): CategoryInfo[] => {
  if (typeof window === 'undefined') return INITIAL_CATEGORIES;
  
  try {
    const saved = localStorage.getItem('al_event_categories');
    if (saved) {
      const parsed = JSON.parse(saved);
      // Merge with initial to ensure all default categories exist
      const initialMap = new Map(INITIAL_CATEGORIES.map(c => [c.id, c]));
      const savedMap = new Map(parsed.map((c: CategoryInfo) => [c.id, c]));
      
      // Combine: saved categories override initial, but keep initial if not in saved
      const combined = [...INITIAL_CATEGORIES];
      parsed.forEach((savedCat: CategoryInfo) => {
        const index = combined.findIndex(c => c.id === savedCat.id);
        if (index >= 0) {
          combined[index] = savedCat;
        } else {
          combined.push(savedCat);
        }
      });
      
      return combined;
    }
  } catch (e) {
    console.error('Error loading categories:', e);
  }
  
  return INITIAL_CATEGORIES;
};

// Save categories to localStorage and update code file
export const saveCategories = async (categories: CategoryInfo[]): Promise<void> => {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.setItem('al_event_categories', JSON.stringify(categories));
    
    // Also update the code file via API
    try {
      const response = await fetch('/api/categories/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ categories })
      });
      
      if (!response.ok) {
        console.warn('Failed to update categories in code file:', await response.text());
      }
    } catch (apiError) {
      // Don't fail if API call fails, localStorage is still saved
      console.warn('Could not update categories in code file:', apiError);
    }
  } catch (e) {
    console.error('Error saving categories:', e);
  }
};

// Add a new category
export const addCategory = async (category: CategoryInfo): Promise<CategoryInfo[]> => {
  const current = getCategories();
  
  // Check if category with same id or name already exists
  if (current.some(c => c.id === category.id || c.name === category.name)) {
    throw new Error('Category already exists');
  }
  
  const updated = [...current, { ...category, createdAt: new Date().toISOString() }];
  await saveCategories(updated);
  return updated;
};

// Update an existing category
export const updateCategory = async (id: string, updates: Partial<CategoryInfo>): Promise<CategoryInfo[]> => {
  const current = getCategories();
  const updated = current.map(c => 
    c.id === id ? { ...c, ...updates } : c
  );
  await saveCategories(updated);
  return updated;
};

// Delete a category (only if it's not a default one)
export const deleteCategory = async (id: string): Promise<CategoryInfo[]> => {
  const current = getCategories();
  const category = current.find(c => c.id === id);
  
  // Prevent deletion of initial categories
  if (category && INITIAL_CATEGORIES.some(ic => ic.id === id)) {
    throw new Error('Cannot delete default category');
  }
  
  const updated = current.filter(c => c.id !== id);
  await saveCategories(updated);
  return updated;
};

// Get category by id
export const getCategoryById = (id: string): CategoryInfo | undefined => {
  return getCategories().find(c => c.id === id);
};

// Get category by name
export const getCategoryByName = (name: EventCategory): CategoryInfo | undefined => {
  return getCategories().find(c => c.name === name);
};

// Export for chatbot integration
export const getCategoriesForChatbot = (): string => {
  const categories = getCategories();
  return categories.map(c => `- ${c.displayName}: ${c.description || 'No description'}`).join('\n');
};


