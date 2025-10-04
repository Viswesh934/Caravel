import React from 'react';
import { Upload, FileSignature, Lock, Target, Send } from 'lucide-react';

interface FileUploadProps {
  onFileUpload: (file: File) => void;
}

export function FileUpload({ onFileUpload }: FileUploadProps) {
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    onFileUpload(file);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file || file.type !== 'application/pdf') return;
    onFileUpload(file);
  };

  return (
    <div 
      className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center p-4"
      onDrop={handleDrop}
      onDragOver={(e) => e.preventDefault()}
    >
      <div className="max-w-3xl w-full">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-red-500/20 to-purple-500/20 rounded-3xl mb-6 backdrop-blur">
            <FileSignature className="w-12 h-12 text-red-500" />
          </div>
          <h1 className="text-6xl font-bold mb-4 bg-gradient-to-r from-red-500 to-purple-500 bg-clip-text text-transparent">
            PDF Field Mapper
          </h1>
          <p className="text-slate-400 text-xl">Precision field placement for document signing workflows</p>
        </div>

        <div className="bg-slate-900/50 backdrop-blur border-2 border-slate-800 rounded-3xl p-10 shadow-2xl">
          <label className="block cursor-pointer group">
            <div className="border-2 border-dashed border-slate-700 rounded-2xl p-16 text-center transition-all group-hover:border-red-500 group-hover:bg-slate-800/50 group-hover:scale-[1.02]">
              <Upload className="w-16 h-16 text-slate-500 mx-auto mb-6 group-hover:text-red-500 transition-all group-hover:scale-110" />
              <p className="text-white font-bold text-xl mb-3">Drop PDF here or click to upload</p>
              <p className="text-slate-400">Supports multi-page documents</p>
            </div>
            <input
              type="file"
              accept="application/pdf"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>

          <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { icon: FileSignature, label: 'Signature Fields', color: 'red' },
              { icon: Lock, label: 'Date Fields', color: 'blue' },
              { icon: Target, label: 'Text Fields', color: 'green' },
              { icon: Send, label: 'API Export', color: 'purple' }
            ].map(({ icon: Icon, label, color }) => (
              <div key={label} className="bg-slate-800/30 border border-slate-700 rounded-xl p-5 text-center hover:border-slate-600 transition-all">
                <Icon className={`w-7 h-7 text-${color}-500 mx-auto mb-3`} />
                <p className="text-white text-sm font-semibold">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}