import { Download, Trash2,FileSignature } from "lucide-react";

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

interface HeaderProps {
  fileName: string;
  apiEndpoint: string;
  onApiEndpointChange: (endpoint: string) => void;
  onExport: () => void;
  onSendToAPI: () => void;
  onClearAll: () => void;
  fieldCount: number;
  isSending: boolean;
  selectedField: FieldRect | undefined;
  onFieldUpdate: (fieldId: string, updates: Partial<FieldRect>) => void;
}

export function Header({
  fileName,
  onExport,
  onClearAll,
  fieldCount,
  selectedField,
  onFieldUpdate
}: HeaderProps) {
  return (
    <div className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-50 shadow-xl">
      <div className="max-w-[1800px] mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <FileSignature className="w-7 h-7 text-red-500" />
            <div>
              <h1 className="text-xl font-bold">PDF Field Mapper</h1>
              <p className="text-xs text-slate-400">{fileName}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {/* Selected Field Quick Actions */}
            {selectedField && (
              <div className="flex items-center gap-2 bg-slate-800 rounded-lg px-3 py-1 mr-2">
                <span className="text-sm text-slate-300">{selectedField.label}</span>
                <button
                  onClick={() => onFieldUpdate(selectedField.id, { required: !selectedField.required })}
                  className={`text-xs px-2 py-1 rounded ${
                    selectedField.required 
                      ? 'bg-red-500 text-white' 
                      : 'bg-slate-700 text-slate-300'
                  }`}
                >
                  {selectedField.required ? 'Required' : 'Optional'}
                </button>
              </div>
            )}
            <button
              onClick={onExport}
              disabled={fieldCount === 0}
              className="flex items-center gap-2 px-5 py-2 bg-green-600 hover:bg-green-700 disabled:bg-slate-700 disabled:text-slate-500 rounded-lg transition-all font-semibold shadow-lg"
            >
              <Download className="w-4 h-4" />
              Export JSON
            </button>
            <button
              onClick={onClearAll}
              disabled={fieldCount === 0}
              className="flex items-center gap-2 px-5 py-2 bg-red-600 hover:bg-red-700 disabled:bg-slate-700 disabled:text-slate-500 rounded-lg transition-all font-semibold shadow-lg"
            >
              <Trash2 className="w-4 h-4" />
              Clear All
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}