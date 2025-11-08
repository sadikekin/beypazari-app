"use client";

import React, { useState } from 'react';
import {
  Square, Circle as CircleIcon, Type, Image as ImageIcon,
  Undo2, Redo2, Layers, Download, Video, Sparkles
} from 'lucide-react';
import { EditorState } from './types';
import CanvasSizeControls from './CanvasSizeControls';
import VideoPromptDropdown from './VideoPromptDropdown';

type TopToolbarProps = {
  state: EditorState;
  onAddLayer: (type: 'image' | 'rectangle' | 'circle' | 'text') => void;
  onUndo: () => void;
  onRedo: () => void;
  onToggleLayersPanel: () => void;
  showLayersPanel: boolean;
  onExportAsImage: () => void;
  onExportAsVideo: (prompt: string) => void;
  onCanvasSizeChange: (width: number, height: number) => void;
  isVideoGenerating?: boolean;
  onToggleFusionPanel?: () => void;
  showFusionPanel?: boolean;
};

const TopToolbar = ({
  state,
  onAddLayer,
  onUndo,
  onRedo,
  onToggleLayersPanel,
  showLayersPanel,
  onExportAsImage,
  onExportAsVideo,
  onCanvasSizeChange,
  isVideoGenerating = false,
  onToggleFusionPanel,
  showFusionPanel = false,
}: TopToolbarProps) => {
  const [showVideoPrompt, setShowVideoPrompt] = useState(false);

  const handleVideoButtonClick = () => {
    setShowVideoPrompt(!showVideoPrompt);
  };

  const handleVideoPromptSubmit = (prompt: string) => {
    onExportAsVideo(prompt);
    setShowVideoPrompt(false);
  };

  const handleVideoPromptClose = () => {
    setShowVideoPrompt(false);
  };
  return (
    <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-4 shadow-sm">
      <div className="flex items-center gap-4">
        <h1 className="text-lg font-semibold text-gray-900">Image Editor</h1>

        <nav className="flex items-center gap-2">
          {/* Shape Tools */}
          <div className="flex items-center bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => onAddLayer('rectangle')}
              className="p-2 rounded hover:bg-gray-200 transition-colors"
              title="Add Rectangle"
              aria-label="Add Rectangle"
            >
              <Square size={18} />
            </button>
            <button
              onClick={() => onAddLayer('circle')}
              className="p-2 rounded hover:bg-gray-200 transition-colors"
              title="Add Circle"
              aria-label="Add Circle"
            >
              <CircleIcon size={18} />
            </button>
            <button
              onClick={() => onAddLayer('text')}
              className="p-2 rounded hover:bg-gray-200 transition-colors"
              title="Add Text"
              aria-label="Add Text"
            >
              <Type size={18} />
            </button>
            <button
              onClick={() => onAddLayer('image')}
              className="p-2 rounded hover:bg-gray-200 transition-colors"
              title="Add Image"
              aria-label="Add Image"
            >
              <ImageIcon size={18} />
            </button>
          </div>

          <div className="w-px h-6 bg-gray-300 mx-3" />

          {/* Export Controls */}
          <div className="flex items-center gap-1">
            <button
              onClick={onExportAsImage}
              className="p-2 rounded hover:bg-gray-200 transition-colors flex items-center gap-1"
              title="Export as Image"
              aria-label="Export as Image"
            >
              <Download size={16} />
              <span className="text-xs">Image</span>
            </button>
            <div className="relative">
              <button
                onClick={handleVideoButtonClick}
                className="p-2 rounded hover:bg-gray-200 transition-colors flex items-center gap-1"
                title="Export as Video"
                aria-label="Export as Video"
                disabled={isVideoGenerating}
              >
                <Video size={16} />
                <span className="text-xs">Video</span>
              </button>
              <VideoPromptDropdown
                isOpen={showVideoPrompt}
                onClose={handleVideoPromptClose}
                onSubmit={handleVideoPromptSubmit}
                isLoading={isVideoGenerating}
              />
            </div>
          </div>

          <div className="w-px h-6 bg-gray-300 mx-3" />

          {/* Fusion Controls */}
          <div className="flex items-center gap-1">
            <button
              onClick={onToggleFusionPanel}
              className={`group relative p-2 rounded-lg transition-all duration-200 flex items-center gap-2 hover:scale-105 ${
                showFusionPanel
                  ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-purple-200'
                  : 'bg-gray-100 hover:bg-purple-100 text-gray-700 hover:text-purple-700'
              }`}
              title="Toggle Image Fusion Panel"
              aria-label="Toggle Image Fusion Panel"
              aria-pressed={showFusionPanel}
            >
              <Sparkles className={`w-4 h-4 ${showFusionPanel ? 'text-white' : 'text-purple-600'}`} />
              <span className="text-xs font-medium">Fusion</span>
              {showFusionPanel && (
                <div className="absolute -top-1 -right-1 w-2 h-2 bg-green-400 rounded-full border-2 border-white"></div>
              )}
            </button>
          </div>

          <div className="w-px h-6 bg-gray-300 mx-3" />

          {/* History Controls */}
          <div className="flex items-center gap-1">
            <button
              onClick={onUndo}
              disabled={state.historyIndex <= 0}
              className="p-2 rounded hover:bg-gray-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              title="Undo"
              aria-label="Undo"
            >
              <Undo2 size={16} />
            </button>
            <button
              onClick={onRedo}
              disabled={state.historyIndex >= state.history.length - 1}
              className="p-2 rounded hover:bg-gray-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              title="Redo"
              aria-label="Redo"
            >
              <Redo2 size={16} />
            </button>
          </div>
        </nav>
      </div>

      <div className="flex items-center gap-2">
        <CanvasSizeControls
          width={state.canvasWidth}
          height={state.canvasHeight}
          onSizeChange={onCanvasSizeChange}
        />
        <button
          onClick={onToggleLayersPanel}
          className={`p-2 rounded transition-colors flex items-center gap-1 ${showLayersPanel ? 'bg-blue-50 text-blue-600' : 'hover:bg-gray-200'
            }`}
          title="Toggle Layers Panel"
          aria-label="Toggle Layers Panel"
          aria-pressed={showLayersPanel}
        >
          <Layers size={16} />
          <span className="text-xs">Layers</span>
        </button>
      </div>
    </header>
  );
};

export default TopToolbar;