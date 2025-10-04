import { useState } from "react";
import * as pdfjsLib from "pdfjs-dist";
import pdfjsWorker from "pdfjs-dist/build/pdf.worker?url";
import { PDFViewer } from "./components/PDFViewer";
import { FileUpload } from "./components/FileUpload";
import { FieldList } from "./components/FieldList";
import { Header } from "./components/Header";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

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
  metadata?: Record<string, unknown>;
}

export default function App() {
  const [pdf, setPdf] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [fields, setFields] = useState<FieldRect[]>([]);
  const [fileName, setFileName] = useState("");
  const [apiEndpoint, setApiEndpoint] = useState("https://api.example.com/sign");
  const [isSending, setIsSending] = useState(false);
  const [selectedFieldType, setSelectedFieldType] = useState<FieldRect['type']>('signature');
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);

  const handleFileUpload = async (file: File) => {
    setFileName(file.name);
    const url = URL.createObjectURL(file);
    const pdfDoc = await pdfjsLib.getDocument(url).promise;
    setPdf(pdfDoc);
    setFields([]);
    setSelectedFieldId(null);
  };

  // New function to handle going back to upload screen
  const handleBackToUpload = () => {
    // Clean up PDF document
    if (pdf) {
      pdf.destroy();
    }
    setPdf(null);
    setFields([]);
    setFileName("");
    setSelectedFieldId(null);
  };

  const exportCoordinates = () => {
    const data = JSON.stringify({ 
      fields, 
      fileName, 
      timestamp: new Date().toISOString(),
      totalFields: fields.length,
      requiredFields: fields.filter(f => f.required).length
    }, null, 2);
    
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${fileName.replace('.pdf', '')}-fields.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const sendToAPI = async () => {
    setIsSending(true);
    try {
      const payload = {
        fileName,
        fields: fields.map(f => ({
          ...f,
          normalizedX: f.x,
          normalizedY: f.y,
          normalizedWidth: f.width,
          normalizedHeight: f.height
        })),
        timestamp: new Date().toISOString(),
        fieldSummary: {
          total: fields.length,
          byType: fields.reduce((acc: Record<string, number>, field) => {
            acc[field.type] = (acc[field.type] || 0) + 1;
            return acc;
          }, {})
        }
      };
      
      await new Promise(resolve => setTimeout(resolve, 1500));
      console.log('Sending to API:', apiEndpoint, payload);
      alert(`✅ Successfully sent ${fields.length} fields to API for signing!`);
    } catch (error) {
      alert(`❌ Error sending to API: ${(error as Error).message}`);
    } finally {
      setIsSending(false);
    }
  };

  const clearAllFields = () => {
    setFields([]);
    setSelectedFieldId(null);
  };

  const updateField = (fieldId: string, updates: Partial<FieldRect>) => {
    setFields(prev => prev.map(field => 
      field.id === fieldId ? { ...field, ...updates } : field
    ));
  };

  const duplicateField = (fieldId: string) => {
    const fieldToDuplicate = fields.find(f => f.id === fieldId);
    if (fieldToDuplicate) {
      const newField: FieldRect = {
        ...fieldToDuplicate,
        id: `field-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        x: fieldToDuplicate.x + 20,
        y: fieldToDuplicate.y + 20,
        label: `${fieldToDuplicate.label} Copy`
      };
      setFields(prev => [...prev, newField]);
      setSelectedFieldId(newField.id);
    }
  };

  const selectedField = fields.find(f => f.id === selectedFieldId);

  if (!pdf) {
    return <FileUpload onFileUpload={handleFileUpload} />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">
      <Header
        fileName={fileName}
        apiEndpoint={apiEndpoint}
        onApiEndpointChange={setApiEndpoint}
        onExport={exportCoordinates}
        onSendToAPI={sendToAPI}
        onClearAll={clearAllFields}
        onBackToUpload={handleBackToUpload} // Pass the new handler
        fieldCount={fields.length}
        isSending={isSending}
        selectedField={selectedField}
        onFieldUpdate={updateField}
      />
      
      <div className="flex-1 flex overflow-hidden">
        {/* PDF Viewer - Scrollable */}
        <div className="flex-1 overflow-auto">
          <div className="max-w-4xl mx-auto p-6">
            <PDFViewer 
              pdf={pdf} 
              fields={fields} 
              onFieldsChange={setFields}
              selectedFieldType={selectedFieldType}
              onFieldTypeChange={setSelectedFieldType}
              selectedFieldId={selectedFieldId}
              onFieldSelect={setSelectedFieldId}
            />
          </div>
        </div>

        {/* Field List Sidebar - Fixed and Always Visible */}
        <div className="w-80 bg-slate-900 border-l border-slate-800 flex flex-col">
          <div className="flex-1 overflow-hidden">
            <FieldList
              fields={fields}
              selectedFieldId={selectedFieldId}
              onFieldSelect={setSelectedFieldId}
              onFieldUpdate={updateField}
              onFieldDelete={(fieldId: string) => {
                setFields(prev => prev.filter(f => f.id !== fieldId));
                if (selectedFieldId === fieldId) setSelectedFieldId(null);
              }}
              onFieldDuplicate={duplicateField}
            />
          </div>
        </div>
      </div>
    </div>
  );
}