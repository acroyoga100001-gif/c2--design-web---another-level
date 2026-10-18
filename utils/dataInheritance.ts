/**
 * DATA INHERITANCE SYSTEM
 * 
 * Sistema dinámico de herencia de datos entre tabs del admin dashboard
 * Las reglas se guardan en localStorage y se aplican automáticamente
 */

import { Event, EventMarketing, Facilitator } from '../types';

export type SourceTab = 'events' | 'categories' | 'facilitators' | 'registrations';
export type TargetTab = 'events' | 'marketing' | 'socials';

export interface InheritanceField {
  id: string;
  sourceField: string;
  targetField: string;
  transform?: 'formatDateForDisplay' | 'formatDateFullFB' | 'extractCity' | 'joinWithAnd' | 'none';
}

export interface InheritanceRule {
  id: string;
  name: string;
  sourceTab: SourceTab;
  targetTab: TargetTab;
  autoSync: boolean;
  fields: InheritanceField[];
  enabled: boolean;
}

// Funciones de transformación
const transformers: Record<string, (value: any, ...args: any[]) => any> = {
  formatDateForDisplay: (dateStr: string) => {
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) {
      return d.toLocaleDateString('en-GB', { weekday: 'long', day: '2-digit', month: 'short' });
    }
    return dateStr;
  },
  
  formatDateFullFB: (dateStr: string) => {
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) {
      return d.toLocaleDateString('en-GB');
    }
    return dateStr;
  },
  
  extractCity: (address: string) => {
    if (!address) return "Oslo";
    if (address.includes("Oslo")) return "Oslo";
    const parts = address.split(',');
    return parts.length > 1 ? parts[parts.length - 1].trim().split(' ')[1] || parts[parts.length - 1].trim() : address;
  },
  
  joinWithAnd: (names: string[]) => {
    return names.filter(Boolean).join(' & ');
  },
  
  none: (value: any) => value
};

// Reglas por defecto
const DEFAULT_RULES: InheritanceRule[] = [
  {
    id: 'events-to-marketing-1',
    name: 'Event → Marketing (Basic Info)',
    sourceTab: 'events',
    targetTab: 'marketing',
    autoSync: true,
    enabled: true,
    fields: [
      { id: 'f1', sourceField: 'title', targetField: 'eventName', transform: 'none' },
      { id: 'f2', sourceField: 'subtitle', targetField: 'eventType', transform: 'none' },
      { id: 'f3', sourceField: 'date', targetField: 'dateFormatted', transform: 'formatDateForDisplay' },
      { id: 'f4', sourceField: 'date', targetField: 'dateFull', transform: 'formatDateFullFB' },
      { id: 'f5', sourceField: 'startTime', targetField: 'startTime', transform: 'none' },
      { id: 'f6', sourceField: 'endTime', targetField: 'endTime', transform: 'none' },
      { id: 'f7', sourceField: 'location', targetField: 'city', transform: 'extractCity' },
      { id: 'f8', sourceField: 'address', targetField: 'locationFull', transform: 'none' },
    ]
  },
  {
    id: 'events-to-marketing-2',
    name: 'Event → Marketing (Content)',
    sourceTab: 'events',
    targetTab: 'marketing',
    autoSync: true,
    enabled: true,
    fields: [
      { id: 'f9', sourceField: 'description', targetField: 'workshopDetails', transform: 'none' },
      { id: 'f10', sourceField: 'program', targetField: 'programSchedule', transform: 'none' },
      { id: 'f11', sourceField: 'priceInfo', targetField: 'priceTiers', transform: 'none' },
      { id: 'f12', sourceField: 'foodInfo', targetField: 'foodDrinksInfo', transform: 'none' },
    ]
  },
  {
    id: 'facilitators-to-marketing',
    name: 'Facilitators → Marketing',
    sourceTab: 'facilitators',
    targetTab: 'marketing',
    autoSync: true,
    enabled: true,
    fields: [
      { id: 'f13', sourceField: 'name', targetField: 'facilitatorName', transform: 'joinWithAnd' }
    ]
  }
];

// Guardar reglas en localStorage
export const saveInheritanceRules = (rules: InheritanceRule[]): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem('al_data_inheritance_rules', JSON.stringify(rules));
  } catch (e) {
    console.error('Error saving inheritance rules:', e);
  }
};

// Cargar reglas desde localStorage
export const getInheritanceRules = (): InheritanceRule[] => {
  if (typeof window === 'undefined') return DEFAULT_RULES;
  
  try {
    const saved = localStorage.getItem('al_data_inheritance_rules');
    if (saved) {
      const parsed = JSON.parse(saved);
      return parsed.length > 0 ? parsed : DEFAULT_RULES;
    }
  } catch (e) {
    console.error('Error loading inheritance rules:', e);
  }
  
  return DEFAULT_RULES;
};

// Aplicar herencia según las reglas
export const applyInheritance = (
  sourceData: any,
  targetData: any,
  sourceType: SourceTab,
  targetType: TargetTab
): any => {
  const rules = getInheritanceRules();
  const applicableRules = rules.filter(
    r => r.sourceTab === sourceType && 
         r.targetTab === targetType && 
         r.autoSync && 
         r.enabled
  );
  
  if (!applicableRules.length) return targetData;
  
  const updates: any = { ...targetData };
  
  applicableRules.forEach(rule => {
    rule.fields.forEach(({ sourceField, targetField, transform = 'none' }) => {
      let value = sourceData?.[sourceField];
      
      if (value !== undefined && value !== null && value !== '') {
        // Aplicar transformación
        if (transform !== 'none' && transformers[transform]) {
          value = transformers[transform](value);
        }
        
        // Solo actualizar si el campo destino está vacío o no existe
        if (!updates[targetField]) {
          updates[targetField] = value;
        }
      }
    });
  });
  
  return updates;
};

// Aplicar herencia de Event a Marketing
export const applyEventToMarketing = (
  event: Event,
  marketing: EventMarketing = {}
): EventMarketing => {
  return applyInheritance(event, marketing, 'events', 'marketing') as EventMarketing;
};

// Aplicar herencia de Facilitators a Marketing
export const applyFacilitatorsToMarketing = (
  facilitatorIds: string[],
  facilitators: Facilitator[],
  marketing: EventMarketing = {}
): EventMarketing => {
  const facilitatorNames = facilitatorIds
    .map(id => facilitators.find(f => f.id === id)?.name)
    .filter(Boolean);
  
  const sourceData = { name: facilitatorNames };
  const result = applyInheritance(sourceData, marketing, 'facilitators', 'marketing') as EventMarketing;
  
  // Aplicar joinWithAnd manualmente si es necesario
  if (facilitatorNames.length > 0 && !result.facilitatorName) {
    result.facilitatorName = transformers.joinWithAnd(facilitatorNames);
  }
  
  return result;
};





