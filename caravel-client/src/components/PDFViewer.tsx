/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useRef, useState } from "react";
import { Crosshair, Move, FileSignature, Lock, Target, ZoomIn, ZoomOut, RefreshCw } from "lucide-react";
import * as pdfjsLib from "pdfjs-dist";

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

interface PDFViewerProps {
  pdf: pdfjsLib.PDFDocumentProxy;
  fields: FieldRect[];
  onFieldsChange: (fields: FieldRect[]) => void;
  selectedFieldType: FieldRect['type'];
  onFieldTypeChange: (type: FieldRect['type']) => void;
  selectedFieldId: string | null;
  onFieldSelect: (id: string | null) => void;
}

interface ResizeHandle {
  position: 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';
  cursor: string;
}

export function PDFViewer({ 
  pdf, 
  fields, 
  onFieldsChange, 
  selectedFieldType, 
  onFieldTypeChange,
  selectedFieldId,
  onFieldSelect
}: PDFViewerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPos, setStartPos] = useState<{x: number; y: number; page: number} | null>(null);
  const [currentRect, setCurrentRect] = useState<FieldRect | null>(null);
  const [dragging, setDragging] = useState<{id: string; offsetX: number; offsetY: number} | null>(null);
  const [resizing, setResizing] = useState<{id: string; handle: string; startX: number; startY: number; startWidth: number; startHeight: number} | null>(null);
  const [scale, setScale] = useState(1.0);
  const [pageViewports, setPageViewports] = useState<{page: number; width: number; height: number}[]>([]);

  const FIELD_COLORS = {
    signature: { border: '#ef4444', bg: 'rgba(239, 68, 68, 0.15)', label: '#ef4444' },
    date: { border: '#3b82f6', bg: 'rgba(59, 130, 246, 0.15)', label: '#3b82f6' },
    text: { border: '#10b981', bg: 'rgba(16, 185, 129, 0.15)', label: '#10b981' },
    initials: { border: '#f59e0b', bg: 'rgba(245, 158, 11, 0.15)', label: '#f59e0b' },
  };

  const FIELD_TYPES = [
    { type: 'signature' as const, icon: FileSignature, color: 'red', label: 'Signature' },
    { type: 'date' as const, icon: Lock, color: 'blue', label: 'Date' },
    { type: 'text' as const, icon: Crosshair, color: 'green', label: 'Text' },
    { type: 'initials' as const, icon: Target, color: 'amber', label: 'Initials' }
  ];

  const RESIZE_HANDLES: ResizeHandle[] = [
    { position: 'n', cursor: 'ns-resize' },
    { position: 's', cursor: 'ns-resize' },
    { position: 'e', cursor: 'ew-resize' },
    { position: 'w', cursor: 'ew-resize' },
    { position: 'ne', cursor: 'nesw-resize' },
    { position: 'nw', cursor: 'nwse-resize' },
    { position: 'se', cursor: 'nwse-resize' },
    { position: 'sw', cursor: 'nesw-resize' },
  ];

  // Calculate responsive scale based on container width
  const calculateScale = (viewportWidth: number, containerWidth: number) => {
    const maxScale = 2.5;
    const minScale = 0.3;
    // Leave some padding (40px on each side)
    const availableWidth = containerWidth - 80;
    const calculatedScale = availableWidth / viewportWidth;
    return Math.max(minScale, Math.min(maxScale, calculatedScale));
  };

  useEffect(() => {
    if (!pdf || !containerRef.current) return;

    const renderPages = async () => {
      if (!containerRef.current) return;
      
      containerRef.current.innerHTML = "";
      const containerWidth = containerRef.current.clientWidth;
      const viewports = [];
      
      for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const viewport = page.getViewport({ scale: 1.0 });
        
        // Calculate scale for this page
        const baseScale = calculateScale(viewport.width, containerWidth);
        const scaledViewport = page.getViewport({ scale: baseScale * scale });
        
        viewports.push({
          page: pageNum,
          width: scaledViewport.width,
          height: scaledViewport.height
        });

        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d")!;
        canvas.width = scaledViewport.width;
        canvas.height = scaledViewport.height;
        canvas.style.width = `${scaledViewport.width}px`;
        canvas.style.height = `${scaledViewport.height}px`;
        canvas.style.display = 'block';
        canvas.style.margin = '0 auto';

        const wrapper = document.createElement("div");
        wrapper.style.position = "relative";
        wrapper.style.marginBottom = "32px";
        wrapper.style.border = "2px solid #334155";
        wrapper.style.borderRadius = "12px";
        wrapper.style.overflow = "hidden";
        wrapper.style.boxShadow = "0 10px 30px rgba(0,0,0,0.3)";
        wrapper.style.background = "#1e293b";
        wrapper.style.width = "100%";
        wrapper.style.display = "flex";
        wrapper.style.flexDirection = "column";
        wrapper.style.alignItems = "center";
        wrapper.style.padding = "20px 0";
        wrapper.appendChild(canvas);

        const overlay = document.createElement("div");
        overlay.style.position = "absolute";
        overlay.style.top = "20px"; // Match padding
        overlay.style.left = "50%";
        overlay.style.transform = "translateX(-50%)";
        overlay.style.width = scaledViewport.width + "px";
        overlay.style.height = scaledViewport.height + "px";
        overlay.style.cursor = "crosshair";
        overlay.dataset.page = String(pageNum);
        overlay.classList.add("pdf-overlay");
        wrapper.appendChild(overlay);

        const pageLabel = document.createElement("div");
        pageLabel.textContent = `Page ${pageNum}`;
        pageLabel.style.position = "absolute";
        pageLabel.style.top = "32px"; // 20px padding + 12px offset
        pageLabel.style.right = "32px";
        pageLabel.style.background = "rgba(15, 23, 42, 0.9)";
        pageLabel.style.color = "white";
        pageLabel.style.padding = "6px 16px";
        pageLabel.style.borderRadius = "6px";
        pageLabel.style.fontSize = "13px";
        pageLabel.style.fontWeight = "700";
        pageLabel.style.pointerEvents = "none";
        pageLabel.style.border = "1px solid #334155";
        pageLabel.style.zIndex = "10";
        wrapper.appendChild(pageLabel);

        containerRef.current.appendChild(wrapper);
        
        // Render the page
        await page.render({ 
          canvasContext: ctx, 
          viewport: scaledViewport,
          canvas: canvas
        }).promise;
      }
      
      setPageViewports(viewports);
    };

    renderPages();
  }, [pdf, scale]);

  // Update scale when window resizes
  useEffect(() => {
    const handleResize = () => {
      // Force re-render by changing scale slightly and then back
      setScale(prev => {
        const newScale = prev * 0.99;
        setTimeout(() => setScale(prev * 1.01), 10);
        return newScale;
      });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [pdf]);

  useEffect(() => {
    if (!containerRef.current) return;
    
    const overlays = containerRef.current.querySelectorAll('.pdf-overlay');
    
    overlays.forEach(overlay => {
      const existingRects = overlay.querySelectorAll('.field-overlay');
      existingRects.forEach(r => r.remove());
      
      const pageNum = Number((overlay as HTMLElement).dataset.page);
      const pageFields = fields.filter(f => f.page === pageNum);
      
      pageFields.forEach((field) => {
        const isSelected = field.id === selectedFieldId;
        const div = document.createElement('div');
        div.className = 'field-overlay';
        div.dataset.fieldId = field.id;
        div.style.position = 'absolute';
        div.style.left = field.x + 'px';
        div.style.top = field.y + 'px';
        div.style.width = field.width + 'px';
        div.style.height = field.height + 'px';
        div.style.cursor = 'move';
        div.style.transition = 'all 0.1s';
        div.style.zIndex = isSelected ? '100' : '5';
        
        const color = FIELD_COLORS[field.type];
        div.style.border = `2px solid ${isSelected ? '#ffffff' : color.border}`;
        div.style.background = isSelected ? 'rgba(255, 255, 255, 0.2)' : color.bg;
        div.style.boxShadow = isSelected ? `0 0 0 3px ${color.border}, 0 0 20px ${color.border}` : 'none';
        
        // Field label
        const label = document.createElement('div');
        label.textContent = field.label;
        label.style.position = 'absolute';
        label.style.top = '-28px';
        label.style.left = '0';
        label.style.background = isSelected ? '#ffffff' : color.label;
        label.style.color = isSelected ? '#1e293b' : 'white';
        label.style.padding = '4px 10px';
        label.style.borderRadius = '4px';
        label.style.fontSize = '10px';
        label.style.fontWeight = '700';
        label.style.whiteSpace = 'nowrap';
        label.style.pointerEvents = 'none';
        label.style.zIndex = '20';
        div.appendChild(label);

        // Required indicator
        if (field.required) {
          const requiredBadge = document.createElement('div');
          requiredBadge.innerHTML = '●';
          requiredBadge.style.position = 'absolute';
          requiredBadge.style.top = '-30px';
          requiredBadge.style.right = '0';
          requiredBadge.style.color = '#ef4444';
          requiredBadge.style.fontSize = '14px';
          requiredBadge.style.pointerEvents = 'none';
          div.appendChild(requiredBadge);
        }

        // Resize handles (only for selected field)
        if (isSelected) {
          RESIZE_HANDLES.forEach(handle => {
            const handleEl = document.createElement('div');
            handleEl.className = 'resize-handle';
            handleEl.dataset.handle = handle.position;
            handleEl.style.position = 'absolute';
            handleEl.style.width = '8px';
            handleEl.style.height = '8px';
            handleEl.style.background = '#ffffff';
            handleEl.style.border = `2px solid ${color.border}`;
            handleEl.style.borderRadius = '1px';
            handleEl.style.cursor = handle.cursor;
            handleEl.style.zIndex = '150';
            
            // Position handles
            switch (handle.position) {
              case 'n': 
                handleEl.style.top = '-6px'; 
                handleEl.style.left = '50%'; 
                handleEl.style.transform = 'translateX(-50%)'; 
                break;
              case 's': 
                handleEl.style.bottom = '-6px'; 
                handleEl.style.left = '50%'; 
                handleEl.style.transform = 'translateX(-50%)'; 
                break;
              case 'e': 
                handleEl.style.right = '-6px'; 
                handleEl.style.top = '50%'; 
                handleEl.style.transform = 'translateY(-50%)'; 
                break;
              case 'w': 
                handleEl.style.left = '-6px'; 
                handleEl.style.top = '50%'; 
                handleEl.style.transform = 'translateY(-50%)'; 
                break;
              case 'ne': 
                handleEl.style.top = '-6px'; 
                handleEl.style.right = '-6px'; 
                break;
              case 'nw': 
                handleEl.style.top = '-6px'; 
                handleEl.style.left = '-6px'; 
                break;
              case 'se': 
                handleEl.style.bottom = '-6px'; 
                handleEl.style.right = '-6px'; 
                break;
              case 'sw': 
                handleEl.style.bottom = '-6px'; 
                handleEl.style.left = '-6px'; 
                break;
            }
            
            div.appendChild(handleEl);
          });
        }
        
        overlay.appendChild(div);
      });
    });
  }, [fields, selectedFieldId, pageViewports]);

  const getOverlayForPage = (pageNum: number): HTMLElement | null => {
    return containerRef.current?.querySelector(`.pdf-overlay[data-page="${pageNum}"]`) as HTMLElement || null;
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    
    // Handle resize handle click
    if (target.classList.contains('resize-handle')) {
      const fieldDiv = target.parentElement;
      const fieldId = fieldDiv?.dataset.fieldId;
      const handle = target.dataset.handle;
      
      if (fieldId && handle) {
        const field = fields.find(f => f.id === fieldId);
        if (field) {
          setResizing({
            id: fieldId,
            handle,
            startX: e.clientX,
            startY: e.clientY,
            startWidth: field.width,
            startHeight: field.height
          });
          onFieldSelect(fieldId);
          e.stopPropagation();
          e.preventDefault();
          return;
        }
      }
    }
    
    // Handle field drag
    if (target.classList.contains('field-overlay')) {
      const fieldId = target.dataset.fieldId;
      const rect = target.getBoundingClientRect();
      setDragging({
        id: fieldId!,
        offsetX: e.clientX - rect.left,
        offsetY: e.clientY - rect.top
      });
      onFieldSelect(fieldId!);
      e.stopPropagation();
      e.preventDefault();
      return;
    }
    
    // Start drawing new field
    const page = Number(target.dataset.page);
    if (!page) return;
    
    const overlay = getOverlayForPage(page);
    if (!overlay) return;
    
    const rect = overlay.getBoundingClientRect();
    setStartPos({ 
      x: e.clientX - rect.left, 
      y: e.clientY - rect.top, 
      page 
    });
    setIsDrawing(true);
    onFieldSelect(null);
    e.preventDefault();
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    // Handle resizing
    if (resizing) {
      const field = fields.find(f => f.id === resizing.id);
      if (!field) return;

      const deltaX = e.clientX - resizing.startX;
      const deltaY = e.clientY - resizing.startY;
      
      let newWidth = resizing.startWidth;
      let newHeight = resizing.startHeight;
      let newX = field.x;
      let newY = field.y;

      switch (resizing.handle) {
        case 'e':
          newWidth = Math.max(20, resizing.startWidth + deltaX);
          break;
        case 'w':
          newWidth = Math.max(20, resizing.startWidth - deltaX);
          newX = field.x + deltaX;
          break;
        case 's':
          newHeight = Math.max(20, resizing.startHeight + deltaY);
          break;
        case 'n':
          newHeight = Math.max(20, resizing.startHeight - deltaY);
          newY = field.y + deltaY;
          break;
        case 'se':
          newWidth = Math.max(20, resizing.startWidth + deltaX);
          newHeight = Math.max(20, resizing.startHeight + deltaY);
          break;
        case 'sw':
          newWidth = Math.max(20, resizing.startWidth - deltaX);
          newHeight = Math.max(20, resizing.startHeight + deltaY);
          newX = field.x + deltaX;
          break;
        case 'ne':
          newWidth = Math.max(20, resizing.startWidth + deltaX);
          newHeight = Math.max(20, resizing.startHeight - deltaY);
          newY = field.y + deltaY;
          break;
        case 'nw':
          newWidth = Math.max(20, resizing.startWidth - deltaX);
          newHeight = Math.max(20, resizing.startHeight - deltaY);
          newX = field.x + deltaX;
          newY = field.y + deltaY;
          break;
      }

      // Get page dimensions to constrain resizing
      const pageViewport = pageViewports.find(p => p.page === field.page);
      if (pageViewport) {
        newX = Math.max(0, Math.min(newX, pageViewport.width - newWidth));
        newY = Math.max(0, Math.min(newY, pageViewport.height - newHeight));
      }

      onFieldsChange(fields.map(f => 
        f.id === resizing.id 
          ? { ...f, x: newX, y: newY, width: newWidth, height: newHeight }
          : f
      ));
      return;
    }
    
    // Handle dragging
    if (dragging) {
      const field = fields.find(f => f.id === dragging.id);
      if (!field) return;

      const overlays = containerRef.current?.querySelectorAll('.pdf-overlay');
      let targetOverlay: HTMLElement | null = null;
      let targetPage = field.page;
      
      // Find which page we're currently over
      overlays?.forEach((overlay) => {
        const htmlOverlay = overlay as HTMLElement;
        const rect = htmlOverlay.getBoundingClientRect();
        if (e.clientX >= rect.left && e.clientX <= rect.right && 
            e.clientY >= rect.top && e.clientY <= rect.bottom) {
          targetOverlay = htmlOverlay;
          targetPage = Number(htmlOverlay.dataset.page);
        }
      });
      
      if (targetOverlay !== null) {
        const rect = (targetOverlay as HTMLElement).getBoundingClientRect();
        const newX = e.clientX - rect.left - dragging.offsetX;
        const newY = e.clientY - rect.top - dragging.offsetY;
        
        // Constrain to page boundaries
        const pageViewport = pageViewports.find(p => p.page === targetPage);
        if (pageViewport) {
          const constrainedX = Math.max(0, Math.min(newX, pageViewport.width - field.width));
          const constrainedY = Math.max(0, Math.min(newY, pageViewport.height - field.height));
          
          onFieldsChange(fields.map(f => 
            f.id === dragging.id 
              ? { ...f, x: constrainedX, y: constrainedY, page: targetPage }
              : f
          ));
        }
      }
      return;
    }
    
    // Handle drawing preview
    if (!isDrawing || !startPos) return;
    
    const overlay = getOverlayForPage(startPos.page);
    if (!overlay) return;
    
    const rect = overlay.getBoundingClientRect();
    const currentX = e.clientX - rect.left;
    const currentY = e.clientY - rect.top;
    
    const width = Math.abs(currentX - startPos.x);
    const height = Math.abs(currentY - startPos.y);
    const x = Math.min(startPos.x, currentX);
    const y = Math.min(startPos.y, currentY);

    // Constrain to page boundaries
    const pageViewport = pageViewports.find(p => p.page === startPos.page);
    if (pageViewport) {
      const constrainedX = Math.max(0, Math.min(x, pageViewport.width - width));
      const constrainedY = Math.max(0, Math.min(y, pageViewport.height - height));
      const constrainedWidth = Math.min(width, pageViewport.width - constrainedX);
      const constrainedHeight = Math.min(height, pageViewport.height - constrainedY);
      
      setCurrentRect({ 
        id: '', 
        page: startPos.page, 
        x: constrainedX, 
        y: constrainedY, 
        width: constrainedWidth, 
        height: constrainedHeight,
        type: selectedFieldType,
        label: `${selectedFieldType.toUpperCase()} ${fields.filter(f => f.type === selectedFieldType).length + 1}`,
        required: false
      });
    }
  };

  const handleMouseUp = () => {
    if (resizing) {
      setResizing(null);
      return;
    }
    
    if (dragging) {
      setDragging(null);
      return;
    }
    
    if (!isDrawing || !startPos || !currentRect) return;

    if (currentRect.width > 10 && currentRect.height > 10) {
      const newField: FieldRect = {
        ...currentRect,
        id: `field-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      };
      onFieldsChange([...fields, newField]);
      onFieldSelect(newField.id);
    }
    
    setIsDrawing(false);
    setStartPos(null);
    setCurrentRect(null);
  };

  // Zoom controls
  const zoomIn = () => setScale(prev => Math.min(prev + 0.1, 2.5));
  const zoomOut = () => setScale(prev => Math.max(prev - 0.1, 0.3));
  const resetZoom = () => setScale(1.0);

  return (
    <div className="space-y-4">
      {/* Controls Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-800/50 backdrop-blur border border-slate-700 rounded-xl p-4">
        <div className="flex items-center gap-4">
          <p className="text-sm text-slate-300 flex items-center gap-2 font-medium">
            <Crosshair className="w-4 h-4 text-red-500" />
            Select field type, then drag to place on PDF
          </p>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Move className="w-3 h-3" />
            Drag to move • Click corners to resize
          </div>
        </div>
        
        {/* Zoom Controls */}
        <div className="flex items-center gap-2 bg-slate-700/50 rounded-lg p-1">
          <button
            onClick={zoomOut}
            className="p-2 rounded-md hover:bg-slate-600 transition-colors"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="px-2 text-sm text-slate-300 min-w-[60px] text-center">
            {Math.round(scale * 100)}%
          </span>
          <button
            onClick={zoomIn}
            className="p-2 rounded-md hover:bg-slate-600 transition-colors"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={resetZoom}
            className="p-2 rounded-md hover:bg-slate-600 transition-colors text-slate-400"
            title="Reset Zoom"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Field Type Palette */}
      <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-xl p-4">
        <div className="flex gap-2 flex-wrap">
          {FIELD_TYPES.map(({ type, icon: Icon, color, label }) => (
            <button
              key={type}
              onClick={() => onFieldTypeChange(type)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                selectedFieldType === type
                  ? `bg-${color}-600 text-white shadow-lg scale-105`
                  : `bg-slate-700/50 text-slate-300 hover:bg-slate-700`
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>
      </div>
      
      {/* PDF Container */}
      <div
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp} // Clean up if mouse leaves
        className="space-y-4 w-full overflow-x-hidden"
        style={{ 
          cursor: dragging ? 'grabbing' : resizing ? `${resizing.handle}-resize` : 'default' 
        }}
      />
      
      {/* Drawing Preview */}
      {currentRect && !dragging && !resizing && (
        <div
          className="fixed inset-0 pointer-events-none z-50"
          style={{
            left: 0,
            top: 0,
            width: '100%',
            height: '100%',
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: currentRect.x,
              top: currentRect.y,
              width: currentRect.width,
              height: currentRect.height,
              border: '2px dashed #ef4444',
              background: 'rgba(239, 68, 68, 0.1)',
              pointerEvents: 'none',
            }}
          />
        </div>
      )}
    </div>
  );
}