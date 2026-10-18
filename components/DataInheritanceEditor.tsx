import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Save, X, ArrowRight, Check } from 'lucide-react';
import { 
  InheritanceRule, 
  InheritanceField, 
  SourceTab, 
  TargetTab,
  getInheritanceRules, 
  saveInheritanceRules 
} from '../utils/dataInheritance';

const TAB_OPTIONS: { value: SourceTab | TargetTab; label: string; color: string }[] = [
  { value: 'events', label: 'Events', color: 'bg-blue-100 border-blue-300 text-blue-800' },
  { value: 'categories', label: 'Categories', color: 'bg-purple-100 border-purple-300 text-purple-800' },
  { value: 'facilitators', label: 'Facilitators', color: 'bg-green-100 border-green-300 text-green-800' },
  { value: 'registrations', label: 'Registrations', color: 'bg-orange-100 border-orange-300 text-orange-800' },
  { value: 'marketing', label: 'Marketing', color: 'bg-pink-100 border-pink-300 text-pink-800' },
  { value: 'socials', label: 'Social Media', color: 'bg-indigo-100 border-indigo-300 text-indigo-800' },
];

const TRANSFORM_OPTIONS = [
  { value: 'none', label: 'None (Direct Copy)' },
  { value: 'formatDateForDisplay', label: 'Format Date (Saturday, 06 Nov)' },
  { value: 'formatDateFullFB', label: 'Format Date (17/01/2025)' },
  { value: 'extractCity', label: 'Extract City from Address' },
  { value: 'joinWithAnd', label: 'Join Array with " & "' },
];

// Get available fields for each tab type
const getSourceFields = (tab: SourceTab): string[] => {
  switch (tab) {
    case 'events':
      return [
        'id', 'title', 'subtitle', 'date', 'dateStart', 'dateEnd', 'location', 'imageUrl', 'status', 'link',
        'type', 'category', 'description', 'targetAudience', 'program', 'aboutTeacher', 'guidelines',
        'foodInfo', 'priceInfo', 'facilitatorIds', 'address', 'isPublished', 'addToMenu',
        'individuallyOrWithSomeone', 'startTime', 'endTime', 'maxCapacity', 'timeStatus', 'marketingStatus'
      ];
    case 'categories':
      return ['id', 'name', 'displayName', 'description', 'createdAt'];
    case 'facilitators':
      return ['id', 'name', 'role', 'bio', 'fullDescription', 'imageUrl', 'socials'];
    case 'registrations':
      return [
        'id', 'eventId', 'eventName', 'name', 'email', 'phone', 'gender', 'hasPaid', 'amountPaid',
        'registrationDate', 'ticketType', 'status', 'stripeCheckoutSessionId', 'paymentId'
      ];
    default:
      return [];
  }
};

const getTargetFields = (tab: TargetTab): string[] => {
  switch (tab) {
    case 'events':
      return [
        'id', 'title', 'subtitle', 'date', 'dateStart', 'dateEnd', 'location', 'imageUrl', 'status', 'link',
        'type', 'category', 'description', 'targetAudience', 'program', 'aboutTeacher', 'guidelines',
        'foodInfo', 'priceInfo', 'facilitatorIds', 'address', 'isPublished', 'addToMenu',
        'individuallyOrWithSomeone', 'startTime', 'endTime', 'maxCapacity', 'timeStatus', 'marketingStatus'
      ];
    case 'marketing':
      return [
        'eventName', 'eventType', 'dateFormatted', 'dateFull', 'startTime', 'endTime', 'city', 'locationFull',
        'availability', 'qrCodeUrl', 'logoUrl', 'limitedSpotsDesc', 'workshopTheme', 'facilitatorName',
        'workshopDetails', 'programSchedule', 'priceTiers', 'foodDrinksInfo', 'artistGuests',
        'additionalActivities', 'meditativeFacePainting', 'registrationUrl', 'facebookPageUrl',
        'shortDescription', 'mainActivity', 'lookForwardSentence', 'classification', 'emailPreSubject',
        'emailPreWelcome', 'emailPreGuidelinesTitle', 'emailPreEssentialSetup', 'emailPreFreshness',
        'emailPreSafety', 'emailPreTogetherTime', 'emailPreCoffeeCorner', 'emailPreSacredSpace',
        'emailPreClosingMessage', 'emailPreContactInfo', 'emailPreClothingPolicy', 'emailPreAttachmentsInfo',
        'emailPostSubject', 'emailPostMainMessage', 'urlPresentation', 'urlCommunityGroup',
        'urlSpotifyPlaylist', 'emailPostAttachmentsInfo', 'emailPostClosingMessage', 'emailPostContactInfo'
      ];
    case 'socials':
      return [
        'eventName', 'eventType', 'dateFormatted', 'dateFull', 'startTime', 'endTime', 'city', 'locationFull',
        'availability', 'workshopTheme', 'facilitatorName', 'workshopDetails', 'programSchedule',
        'priceTiers', 'foodDrinksInfo', 'artistGuests', 'additionalActivities', 'registrationUrl'
      ];
    default:
      return [];
  }
};

interface DataInheritanceEditorProps {
  rule?: InheritanceRule | null;
  onClose?: () => void;
  onSave?: (rule: InheritanceRule) => void;
}

export const DataInheritanceEditor: React.FC<DataInheritanceEditorProps> = ({ rule: initialRule, onClose, onSave }) => {
  const [editingRule, setEditingRule] = useState<InheritanceRule | null>(initialRule || null);
  const [isCreating, setIsCreating] = useState(!initialRule);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (initialRule) {
      setEditingRule(initialRule);
      setIsCreating(false);
    } else {
      const newRule: InheritanceRule = {
        id: `rule-${Date.now()}`,
        name: 'New Inheritance Rule',
        sourceTab: 'events',
        targetTab: 'marketing',
        autoSync: true,
        enabled: true,
        fields: []
      };
      setEditingRule(newRule);
      setIsCreating(true);
    }
  }, [initialRule]);

  const handleSaveRule = () => {
    if (!editingRule) return;
    
    const rules = getInheritanceRules();
    let updatedRules: InheritanceRule[];
    
    if (isCreating) {
      updatedRules = [...rules, editingRule];
    } else {
      updatedRules = rules.map(r => r.id === editingRule.id ? editingRule : r);
    }
    
    saveInheritanceRules(updatedRules);
    setSaved(true);
    
    if (onSave) {
      onSave(editingRule);
    }
    
    setTimeout(() => {
      setSaved(false);
      if (onClose) {
        onClose();
      }
    }, 1500);
  };

  const handleAddField = () => {
    if (!editingRule) return;
    
    const newField: InheritanceField = {
      id: `field-${Date.now()}`,
      sourceField: '',
      targetField: '',
      transform: 'none'
    };
    setEditingRule({
      ...editingRule,
      fields: [...editingRule.fields, newField]
    });
  };

  const handleDeleteField = (fieldId: string) => {
    if (!editingRule) return;
    
    setEditingRule({
      ...editingRule,
      fields: editingRule.fields.filter(f => f.id !== fieldId)
    });
  };

  const handleUpdateField = (fieldId: string, updates: Partial<InheritanceField>) => {
    if (!editingRule) return;
    
    setEditingRule({
      ...editingRule,
      fields: editingRule.fields.map(f => f.id === fieldId ? { ...f, ...updates } : f)
    });
  };

  if (!editingRule) return null;

  const sourceFields = getSourceFields(editingRule.sourceTab);
  const targetFields = getTargetFields(editingRule.targetTab);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b p-4 flex justify-between items-center z-10">
          <h3 className="text-xl font-bold">{isCreating ? 'Create' : 'Edit'} Inheritance Rule</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Rule Name */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Rule Name</label>
            <input
              type="text"
              value={editingRule.name}
              onChange={e => setEditingRule({ ...editingRule, name: e.target.value })}
              className="w-full p-2 border rounded-lg"
              placeholder="e.g., Event → Marketing (Basic Info)"
            />
          </div>

          {/* Source & Target Tabs */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Source Tab</label>
              <select
                value={editingRule.sourceTab}
                onChange={e => setEditingRule({ ...editingRule, sourceTab: e.target.value as SourceTab, fields: [] })}
                className="w-full p-2 border rounded-lg"
              >
                {TAB_OPTIONS.filter(t => ['events', 'categories', 'facilitators', 'registrations'].includes(t.value)).map(tab => (
                  <option key={tab.value} value={tab.value}>{tab.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Target Tab</label>
              <select
                value={editingRule.targetTab}
                onChange={e => setEditingRule({ ...editingRule, targetTab: e.target.value as TargetTab, fields: [] })}
                className="w-full p-2 border rounded-lg"
              >
                {TAB_OPTIONS.filter(t => ['events', 'marketing', 'socials'].includes(t.value)).map(tab => (
                  <option key={tab.value} value={tab.value}>{tab.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Auto Sync Toggle */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="autoSync"
              checked={editingRule.autoSync}
              onChange={e => setEditingRule({ ...editingRule, autoSync: e.target.checked })}
              className="w-4 h-4"
            />
            <label htmlFor="autoSync" className="text-sm font-bold text-gray-700">
              Auto-Sync (Apply automatically when data changes)
            </label>
          </div>

          {/* Enabled Toggle */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="enabled"
              checked={editingRule.enabled}
              onChange={e => setEditingRule({ ...editingRule, enabled: e.target.checked })}
              className="w-4 h-4"
            />
            <label htmlFor="enabled" className="text-sm font-bold text-gray-700">
              Enabled
            </label>
          </div>

          {/* Fields */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-bold text-gray-700">Fields Mapping</label>
              <button
                onClick={handleAddField}
                className="text-sm text-brand-accent hover:underline flex items-center gap-1 font-bold"
              >
                <Plus size={14} /> Add Field
              </button>
            </div>

            <div className="space-y-2">
              {editingRule.fields.map(field => (
                <div key={field.id} className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <select
                    value={field.sourceField}
                    onChange={e => handleUpdateField(field.id, { sourceField: e.target.value })}
                    className="flex-1 p-2 border rounded text-sm"
                  >
                    <option value="">Select Source Field</option>
                    {sourceFields.map(f => (
                      <option key={f} value={f}>{f}</option>
                    ))}
                  </select>
                  <ArrowRight size={16} className="text-gray-400" />
                  <select
                    value={field.targetField}
                    onChange={e => handleUpdateField(field.id, { targetField: e.target.value })}
                    className="flex-1 p-2 border rounded text-sm"
                  >
                    <option value="">Select Target Field</option>
                    {targetFields.map(f => (
                      <option key={f} value={f}>{f}</option>
                    ))}
                  </select>
                  <select
                    value={field.transform || 'none'}
                    onChange={e => handleUpdateField(field.id, { transform: e.target.value as any })}
                    className="p-2 border rounded text-sm min-w-[180px]"
                  >
                    {TRANSFORM_OPTIONS.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                  <button
                    onClick={() => handleDeleteField(field.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded"
                    title="Delete Field"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
              {editingRule.fields.length === 0 && (
                <div className="text-center py-4 text-gray-400 text-sm">
                  No fields mapped. Click "Add Field" to start mapping fields.
                </div>
              )}
            </div>
          </div>

          {/* Save Button */}
          <div className="flex gap-2 pt-4 border-t">
            <button
              onClick={handleSaveRule}
              className={`flex-1 py-3 rounded-lg font-bold flex items-center justify-center gap-2 ${
                saved ? 'bg-green-500 text-white' : 'bg-brand-accent text-white hover:bg-brand-accent/90'
              }`}
            >
              {saved ? (
                <>
                  <Check size={18} /> Saved!
                </>
              ) : (
                <>
                  <Save size={18} /> {isCreating ? 'Create Rule' : 'Save Changes'}
                </>
              )}
            </button>
            <button
              onClick={onClose}
              className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};




