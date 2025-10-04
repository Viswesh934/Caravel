import { useState, useRef, useEffect } from "react";
import { Target, Trash2, Copy, Settings } from "lucide-react";

interface FieldRect {
  id: string;
  page: number;
  x: number;
  y: number;
  width: number;
  height: number;
  type: 'signature' | 'date' | 'text' | 'initials';
  label: string;
  required: boolean;
  placeholder?: string;
}

interface FieldListProps {
  fields: FieldRect[];
  selectedFieldId: string | null;
  onFieldSelect: (id: string | null) => void;
  onFieldUpdate: (fieldId: string, updates: Partial<FieldRect>) => void;
  onFieldDelete: (fieldId: string) => void;
  onFieldDuplicate: (fieldId: string) => void;
}

export function FieldList({ 
  fields, 
  selectedFieldId, 
  onFieldSelect, 
  onFieldUpdate, 
  onFieldDelete, 
  onFieldDuplicate 
}: FieldListProps) {
  const [expandedField, setExpandedField] = useState<string | null>(null);
  const fieldsListRef = useRef<HTMLDivElement>(null);
  const scrollPositionRef = useRef(0);

  const FIELD_COLORS = {
    signature: 'bg-red-500/10 border-red-500/30 text-red-400',
    date: 'bg-blue-500/10 border-blue-500/30 text-blue-400',
    text: 'bg-green-500/10 border-green-500/30 text-green-400',
    initials: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
  };

  // Save scroll position before updates
  useEffect(() => {
    if (fieldsListRef.current) {
      scrollPositionRef.current = fieldsListRef.current.scrollTop;
    }
  });

  // Restore scroll position after updates
  useEffect(() => {
    if (fieldsListRef.current && scrollPositionRef.current > 0) {
      fieldsListRef.current.scrollTop = scrollPositionRef.current;
    }
  });

  const toggleExpand = (fieldId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (fieldsListRef.current) {
      scrollPositionRef.current = fieldsListRef.current.scrollTop;
    }
    setExpandedField(expandedField === fieldId ? null : fieldId);
  };

  const handleFieldSelect = (fieldId: string) => {
    if (fieldsListRef.current) {
      scrollPositionRef.current = fieldsListRef.current.scrollTop;
    }
    onFieldSelect(fieldId);
  };

  const handleFieldUpdate = (fieldId: string, updates: Partial<FieldRect>) => {
    if (fieldsListRef.current) {
      scrollPositionRef.current = fieldsListRef.current.scrollTop;
    }
    onFieldUpdate(fieldId, updates);
  };

  const handleFieldDelete = (fieldId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (fieldsListRef.current) {
      scrollPositionRef.current = fieldsListRef.current.scrollTop;
    }
    onFieldDelete(fieldId);
  };

  const handleFieldDuplicate = (fieldId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (fieldsListRef.current) {
      scrollPositionRef.current = fieldsListRef.current.scrollTop;
    }
    onFieldDuplicate(fieldId);
  };

  const selectedField = fields.find(f => f.id === selectedFieldId);

  return (
    <div className="h-full flex flex-col">
      {/* Selected Field Details */}
      {selectedField && (
        <div className="bg-slate-800/50 backdrop-blur border-b border-slate-700 p-4 flex-shrink-0">
          <h3 className="text-lg font-bold mb-3 flex items-center gap-2">
            <Settings className="w-5 h-5 text-blue-500" />
            Field Properties
          </h3>
          
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">
                Field Label
              </label>
              <input
                type="text"
                value={selectedField.label}
                onChange={(e) => handleFieldUpdate(selectedField.id, { label: e.target.value })}
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-sm focus:border-blue-500 outline-none"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">
                Placeholder Text
              </label>
              <input
                type="text"
                value={selectedField.placeholder || ''}
                onChange={(e) => handleFieldUpdate(selectedField.id, { placeholder: e.target.value })}
                placeholder="Optional placeholder text"
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-sm focus:border-blue-500 outline-none"
              />
            </div>
            
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm font-medium text-slate-300">
                Required Field
              </label>
              <button
                title="Toggle Required"
                onClick={() => handleFieldUpdate(selectedField.id, { required: !selectedField.required })}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  selectedField.required ? 'bg-red-500' : 'bg-slate-600'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    selectedField.required ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
            
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <div className="text-slate-400">Position</div>
                <div className="font-mono">X: {selectedField.x.toFixed(0)}</div>
                <div className="font-mono">Y: {selectedField.y.toFixed(0)}</div>
              </div>
              <div>
                <div className="text-slate-400">Size</div>
                <div className="font-mono">W: {selectedField.width.toFixed(0)}</div>
                <div className="font-mono">H: {selectedField.height.toFixed(0)}</div>
              </div>
            </div>
            
            <div className="flex gap-2 pt-1">
              <button
                onClick={() => handleFieldDuplicate(selectedField.id, { stopPropagation: () => {} } as React.MouseEvent)}
                className="flex-1 flex items-center justify-center gap-2 px-2 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors text-sm"
              >
                <Copy className="w-3 h-3" />
                Duplicate
              </button>
              <button
                onClick={() => handleFieldDelete(selectedField.id, { stopPropagation: () => {} } as React.MouseEvent)}
                className="flex-1 flex items-center justify-center gap-2 px-2 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors text-sm"
              >
                <Trash2 className="w-3 h-3" />
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fields List */}
      <div className="flex-1 flex flex-col min-h-0">
        <div className="p-4 border-b border-slate-800 flex-shrink-0">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Target className="w-5 h-5 text-red-500" />
            Mapped Fields ({fields.length})
          </h2>
        </div>
        
        <div className="flex-1 overflow-hidden">
          {fields.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full p-8 text-center">
              <Target className="w-16 h-16 text-slate-700 mb-4" />
              <p className="text-slate-500 text-sm">No fields mapped yet</p>
              <p className="text-slate-600 text-xs mt-2">Drag on the PDF to create fields</p>
            </div>
          ) : (
            <div 
              ref={fieldsListRef}
              className="h-full overflow-y-auto space-y-2 p-4"
            >
              {fields.map((field) => {
                const colorClass = FIELD_COLORS[field.type];
                const isSelected = field.id === selectedFieldId;
                const isExpanded = field.id === expandedField;
                
                return (
                  <div 
                    key={field.id} 
                    className={`${colorClass} border rounded-xl transition-all group ${
                      isSelected ? 'ring-2 ring-white scale-[1.02]' : ''
                    }`}
                  >
                    <div 
                      className="p-3 cursor-pointer"
                      onClick={() => handleFieldSelect(field.id)}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs">{field.label}</span>
                          {field.required && (
                            <span className="text-red-500 text-xs">●</span>
                          )}
                        </div>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={(e) => toggleExpand(field.id, e)}
                            className="p-1 hover:bg-slate-500/30 rounded"
                            title="Field settings"
                          >
                            <Settings className="w-3 h-3" />
                          </button>
                          <button
                            onClick={(e) => handleFieldDuplicate(field.id, e)}
                            className="p-1 hover:bg-slate-500/30 rounded"
                            title="Duplicate field"
                          >
                            <Copy className="w-3 h-3" />
                          </button>
                          <button
                            onClick={(e) => handleFieldDelete(field.id, e)}
                            className="p-1 hover:bg-red-500/30 rounded"
                            title="Delete field"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      
                      <div className="text-[10px] text-slate-400 space-y-0.5 font-mono">
                        <div>Page {field.page} • {field.type.toUpperCase()}</div>
                        <div>X: {field.x.toFixed(0)} Y: {field.y.toFixed(0)}</div>
                        <div>Size: {field.width.toFixed(0)} × {field.height.toFixed(0)}</div>
                      </div>
                      
                      {field.placeholder && (
                        <div className="text-[10px] text-slate-500 mt-1">
                          Placeholder: "{field.placeholder}"
                        </div>
                      )}
                    </div>
                    
                    {/* Quick edit panel */}
                    {isExpanded && (
                      <div className="px-3 pb-3 border-t border-slate-500/30 pt-2">
                        <div className="space-y-2">
                          <input
                            type="text"
                            value={field.label}
                            onChange={(e) => handleFieldUpdate(field.id, { label: e.target.value })}
                            className="w-full px-2 py-1 bg-slate-700 border border-slate-600 rounded text-xs focus:border-blue-500 outline-none"
                          />
                          <div className="flex items-center justify-between text-xs">
                            <span>Required</span>
                            <button
                              title="Toggle Required"
                              onClick={() => handleFieldUpdate(field.id, { required: !field.required })}
                              className={`relative inline-flex h-4 w-7 items-center rounded-full transition-colors ${
                                field.required ? 'bg-red-500' : 'bg-slate-600'
                              }`}
                            >
                              <span
                                className={`inline-block h-2 w-2 transform rounded-full bg-white transition-transform ${
                                  field.required ? 'translate-x-4' : 'translate-x-1'
                                }`}
                              />
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}