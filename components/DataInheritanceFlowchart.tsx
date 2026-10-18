import React from 'react';
import { ArrowRight, Link as LinkIcon, Edit, Plus } from 'lucide-react';
import { getInheritanceRules, InheritanceRule } from '../utils/dataInheritance';

interface DataInheritanceFlowchartProps {
  onEdit?: (rule: InheritanceRule) => void;
  onCreate?: () => void;
}

const TAB_COLORS: Record<string, string> = {
  'events': 'bg-blue-100 border-blue-300 text-blue-800',
  'categories': 'bg-purple-100 border-purple-300 text-purple-800',
  'facilitators': 'bg-green-100 border-green-300 text-green-800',
  'registrations': 'bg-orange-100 border-orange-300 text-orange-800',
  'marketing': 'bg-pink-100 border-pink-300 text-pink-800',
  'socials': 'bg-indigo-100 border-indigo-300 text-indigo-800',
};

const TAB_LABELS: Record<string, string> = {
  'events': 'Events',
  'categories': 'Categories',
  'facilitators': 'Facilitators',
  'registrations': 'Registrations',
  'marketing': 'Marketing',
  'socials': 'Social Media',
};

export const DataInheritanceFlowchart: React.FC<DataInheritanceFlowchartProps> = ({ onEdit, onCreate, refreshTrigger }) => {
  const [rules, setRules] = useState<InheritanceRule[]>(getInheritanceRules());

  useEffect(() => {
    setRules(getInheritanceRules());
  }, [refreshTrigger]);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-2">
          <LinkIcon size={20} className="text-brand-accent" />
          <h3 className="text-lg font-bold text-gray-800">Data Inheritance Rules</h3>
        </div>
      </div>

      <div className="space-y-4 mb-6">
        {rules.map((rule) => (
          <div
            key={rule.id}
            className={`border-2 rounded-lg p-4 ${
              rule.enabled ? 'border-gray-200 bg-white' : 'border-gray-100 bg-gray-50 opacity-60'
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="font-bold text-lg text-gray-800">{rule.name}</h3>
                  {rule.autoSync && (
                    <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-bold">Auto-Sync</span>
                  )}
                  {!rule.enabled && (
                    <span className="px-2 py-1 bg-gray-200 text-gray-600 rounded text-xs font-bold">Disabled</span>
                  )}
                </div>
                
                <div className="flex items-center gap-3 mb-3">
                  <div className={`px-3 py-1 rounded-lg border-2 font-bold text-sm ${TAB_COLORS[rule.sourceTab] || 'bg-gray-100'}`}>
                    {TAB_LABELS[rule.sourceTab] || rule.sourceTab}
                  </div>
                  <ArrowRight size={16} className="text-gray-400" />
                  <div className={`px-3 py-1 rounded-lg border-2 font-bold text-sm ${TAB_COLORS[rule.targetTab] || 'bg-gray-100'}`}>
                    {TAB_LABELS[rule.targetTab] || rule.targetTab}
                  </div>
                </div>

                {/* Fields List */}
                <div className="space-y-2">
                  {rule.fields.length > 0 ? (
                    rule.fields.map(field => (
                      <div key={field.id} className="flex items-center gap-2 text-sm bg-gray-50 p-2 rounded border border-gray-200">
                        <span className="font-semibold text-gray-700 min-w-[120px]">{field.sourceField}</span>
                        <ArrowRight size={12} className="text-gray-400" />
                        <span className="font-semibold text-gray-700 min-w-[120px]">{field.targetField}</span>
                        {field.transform && field.transform !== 'none' && (
                          <span className="text-xs text-gray-500 bg-gray-200 px-2 py-0.5 rounded">
                            {field.transform}
                          </span>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="text-xs text-gray-400 italic">No fields mapped</div>
                  )}
                </div>
              </div>

              <div className="flex gap-2 ml-4">
                {onEdit && (
                  <button
                    onClick={() => onEdit(rule)}
                    className="px-4 py-2 bg-brand-accent text-white rounded-lg hover:bg-brand-accent/90 transition-colors flex items-center gap-2 font-bold"
                  >
                    <Edit size={16} /> Edit
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {rules.length === 0 && (
        <div className="text-center py-8 text-gray-400 mb-6">
          <p>No inheritance rules configured.</p>
          <p className="text-sm mt-2">Click "Create new Inheritance Rule" to add your first rule.</p>
        </div>
      )}

      {/* Create New Rule Button */}
      {onCreate && (
        <button
          onClick={onCreate}
          className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-brand-accent hover:text-brand-accent hover:bg-brand-accent/5 transition-all flex items-center justify-center gap-2 font-bold"
        >
          <Plus size={20} /> Create new Inheritance Rule
        </button>
      )}
    </div>
  );
};




