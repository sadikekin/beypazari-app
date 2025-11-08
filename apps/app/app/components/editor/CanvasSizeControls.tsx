"use client";

import React, { useState } from 'react';
import { Maximize2, ChevronDown } from 'lucide-react';

type CanvasSizeControlsProps = {
  width: number;
  height: number;
  onSizeChange: (width: number, height: number) => void;
};

// Predefined canvas sizes with only supported dimensions for video generation
const CANVAS_SIZES = [
  { name: 'Square (1:1)', width: 1080, height: 1080 },
  { name: 'Portrait (9:16)', width: 1080, height: 1920 },
  { name: 'Landscape (16:9)', width: 1920, height: 1080 },
];

const CanvasSizeControls = ({ width, height, onSizeChange }: CanvasSizeControlsProps) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleSizeSelect = (selectedWidth: number, selectedHeight: number) => {
    onSizeChange(selectedWidth, selectedHeight);
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 rounded hover:bg-gray-200 transition-colors flex items-center gap-1"
        title="Canvas Size"
        aria-label="Canvas Size"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        <Maximize2 size={16} />
        <span className="text-xs">{width}×{height}</span>
        <ChevronDown size={12} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <>
          {/* Backdrop to close dropdown when clicking outside */}
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />
          
          {/* Dropdown menu */}
          <div className="absolute top-full right-0 mt-1 w-64 bg-white border border-gray-200 rounded-lg shadow-lg z-20 overflow-hidden">
            <div className="max-h-80 overflow-y-auto">
              <div className="p-2 border-b border-gray-100">
                <div className="text-xs font-medium text-gray-500 mb-1">Current Size</div>
                <div className="text-sm font-medium">{width} × {height}px</div>
              </div>
              
              <div className="py-1" role="listbox">
                {CANVAS_SIZES.map((size, index) => (
                  <button
                    key={index}
                    onClick={() => handleSizeSelect(size.width, size.height)}
                    className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 transition-colors flex items-center justify-between ${
                      size.width === width && size.height === height ? 'bg-blue-50 text-blue-600' : 'text-gray-700'
                    }`}
                    role="option"
                    aria-selected={size.width === width && size.height === height}
                  >
                    <span>{size.name}</span>
                    <span className="text-xs text-gray-500">{size.width}×{size.height}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default CanvasSizeControls;