# 📄 PDF Field Mapper

<div align="center">

![PDF Field Mapper](https://img.shields.io/badge/PDF-Field%20Mapper-blue)
![React](https://img.shields.io/badge/React-18.2+-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-3178C6?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-06B6D4?logo=tailwindcss)

**Precision field placement for document signing workflows**



</div>

## 🎯 Overview

PDF Field Mapper is a powerful web application that enables precise placement of form fields on PDF documents for digital signing workflows. Create, position, and customize signature fields, date fields, text inputs, and more with pixel-perfect accuracy.

![PDF Field Mapper Interface](https://via.placeholder.com/800x400/1e293b/ffffff?text=PDF+Field+Mapper+Interface)

## ✨ Features

### 🎨 Core Functionality
- **📝 Field Creation** - Drag to create signature, date, text, and initial fields
- **🎯 Precision Placement** - Pixel-perfect positioning with visual feedback
- **🔄 Resizable Fields** - 8-point resizing handles for perfect sizing
- **🚀 Drag & Drop** - Intuitive field repositioning across pages
- **📊 Real-time Preview** - Instant visual feedback of all field placements

### 🛠 Advanced Features
- **⚡ Smart Field Management**
  - Individual field properties (labels, placeholders, required flags)
  - Field duplication and bulk operations
  - Multi-page field support
- **🎮 Interactive Controls**
  - Zoom in/out with smooth scaling
  - Responsive design for all screen sizes
  - Keyboard-friendly navigation
- **📤 Export Options**
  - JSON export with field coordinates
  - API integration ready
  - Structured data formats

### 🎪 Professional Tools
- **🔧 Field Properties Panel** - Detailed field customization
- **📋 Field List Overview** - Always-visible field management sidebar
- **🎯 Visual Indicators** - Color-coded field types with selection states
- **📱 Responsive Design** - Works seamlessly on desktop and tablet

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ 
- npm or yarn
- Modern web browser

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/your-username/caravel.git
cd pdf-field-mapper
```

2. **Install dependencies**
```bash
npm install
```

3. **Start development server**
```bash
npm run dev
```

4. **Open your browser**
```
Navigate to http://localhost:5173
```

### Build for Production

```bash
npm run build
npm run preview
```

## 📖 Usage Guide

### 1. Upload PDF
- Drag and drop a PDF file or click to upload
- Supports multi-page documents
- Automatic rendering with optimal scaling

### 2. Create Fields
- Select field type from the palette (Signature, Date, Text, Initials)
- Click and drag on the PDF to create fields
- Use resize handles to adjust field dimensions

### 3. Customize Properties
- Click any field to open properties panel
- Set custom labels and placeholder text
- Mark fields as required/optional
- Duplicate or delete fields as needed

### 4. Export & Integrate
- Export field coordinates as JSON
- Send directly to your API endpoint
- Use structured data for automation

## 🏗 Architecture

```
src/
├── components/
│   ├── PDFViewer/          # Main PDF rendering and field interaction
│   ├── FieldList/          # Field management sidebar
│   ├── Header/             # Application header with controls
│   └── FileUpload/         # PDF upload interface
├── hooks/                  # Custom React hooks
├── types/                  # TypeScript definitions
└── utils/                  # Utility functions
```

### Key Technologies
- **Frontend**: React 18 + TypeScript
- **PDF Rendering**: PDF.js
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Build Tool**: Vite

## 📊 API Integration

### Field Data Structure
```typescript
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
```

### Export Format
```json
{
  "fileName": "document.pdf",
  "fields": [...],
  "timestamp": "2024-01-15T10:30:00.000Z",
  "totalFields": 5,
  "requiredFields": 3,
  "fieldSummary": {
    "signature": 2,
    "date": 1,
    "text": 1,
    "initials": 1
  }
}
```

## 🎨 Customization

### Field Types
Easily extend supported field types by modifying the `FIELD_TYPES` configuration:

```typescript
const FIELD_TYPES = [
  { type: 'signature', icon: FileSignature, color: 'red', label: 'Signature' },
  { type: 'date', icon: Calendar, color: 'blue', label: 'Date' },
  // Add your custom field types here
];
```

### Styling
The application uses Tailwind CSS for easy customization:
- Modify colors in `tailwind.config.js`
- Customize component styles in individual files
- Theme support ready for implementation


### Development Setup
1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📝 Roadmap

### 🚧 Coming Soon
- [ ] Multi-select and bulk operations
- [ ] Undo/redo functionality
- [ ] Field templates and presets
- [ ] Alignment guides and snap-to-grid
- [ ] Collaborative editing
- [ ] Mobile touch optimization

### 🎯 Future Plans
- [ ] AI-powered field detection
- [ ] eSignature provider integrations
- [ ] Advanced validation rules
- [ ] Workflow automation
- [ ] Plugin system

## 🐛 Troubleshooting

### Common Issues

**PDF Rendering Problems**
- Ensure PDF files are not password protected
- Check browser console for PDF.js errors
- Verify file size is within reasonable limits

**Field Placement Issues**
- Clear browser cache if fields aren't rendering properly
- Check zoom level for precise placement
- Ensure you're using a supported browser

### Browser Support
- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+



## 🙏 Acknowledgments

- [PDF.js](https://mozilla.github.io/pdf.js/) for PDF rendering capabilities
- [Lucide](https://lucide.dev/) for beautiful icons
- [Tailwind CSS](https://tailwindcss.com/) for utility-first styling



---

<div align="center">

**Built with ❤️ for the digital document revolution**


</div>