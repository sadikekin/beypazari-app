"use client";

import React, { useState } from 'react';
import {
  Eye,
  EyeOff,
  Banana,
  Trash2,
  Layers,
  GripVertical,
  Image as ImageIcon,
  Square,
  Circle as CircleIcon,
  Type,
  Bold,
  Italic,
  Underline,
  Check,
  Sparkles,
} from 'lucide-react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { EditorState, Layer } from './types';

type LayersPanelProps = {
  state: EditorState;
  onStateChange: (state: EditorState) => void;
  onLayerSelect: (layerId: string | null) => void;
  onToggleVisibility: (layerId: string) => void;
  onDeleteLayer: (layerId?: string) => void;
  onUpdateLayer: (layerId: string, updates: Partial<Layer>) => void;
  onRemoveBgLayer: (layerId: string) => void;
  removingBg?: string | null;
  selectedForFusion: string[];
  onToggleFusionSelection: (layerId: string) => void;
};

const SortableLayerItem = ({
  layer,
  isSelected,
  activeId,
  onLayerSelect,
  onToggleVisibility,
  onDeleteLayer,
  onUpdateLayer,
  onRemoveBgLayer,
  removingBg,
  selectedForFusion,
  onToggleFusionSelection
}: {
  layer: Layer;
  isSelected: boolean;
  activeId: string | null;
  onLayerSelect: (layerId: string) => void;
  onToggleVisibility: (layerId: string) => void;
  onDeleteLayer: (layerId: string) => void;
  onUpdateLayer: (layerId: string, updates: Partial<Layer>) => void;
  onRemoveBgLayer: (layerId: string) => void;
  removingBg?: string | null;
  selectedForFusion: string[];
  onToggleFusionSelection: (layerId: string) => void;
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: layer.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const Icon = layer.type === 'image' ? ImageIcon :
    layer.type === 'rectangle' ? Square :
      layer.type === 'circle' ? CircleIcon : Type;

  const isSelectedForFusion = selectedForFusion.includes(layer.id);

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (layer.type === 'text') {
      onUpdateLayer(layer.id, { text: e.target.value });
    }
  };

  const handleFontSizeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (layer.type === 'text') {
      onUpdateLayer(layer.id, { fontSize: parseInt(e.target.value) });
    }
  };

  const handleFontFamilyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (layer.type === 'text') {
      onUpdateLayer(layer.id, { fontFamily: e.target.value });
    }
  };

  const handleColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (layer.type === 'text') {
      onUpdateLayer(layer.id, { fill: e.target.value });
    }
  };

  const handleFontWeightChange = (weight: string) => {
    if (layer.type === 'text') {
      onUpdateLayer(layer.id, { fontWeight: weight });
    }
  };

  const handleFontStyleChange = (style: string) => {
    if (layer.type === 'text') {
      onUpdateLayer(layer.id, { fontStyle: style });
    }
  };

  const handleTextDecorationChange = (decoration: string) => {
    if (layer.type === 'text') {
      onUpdateLayer(layer.id, { textDecoration: decoration });
    }
  };


  return (
    <div ref={setNodeRef} style={style} {...attributes}>
      <div
        onClick={() => onLayerSelect(layer.id)}
        className={`group p-3 rounded-lg border transition-all ${isSelected
          ? 'border-blue-500 bg-blue-50'
          : isSelectedForFusion
          ? 'border-purple-500 bg-purple-50'
          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
          } ${activeId === layer.id ? 'opacity-50' : ''}`}
      >
        <div className="flex items-center gap-3">
          {/* Drag Handle */}
          <div {...listeners} className="cursor-move">
            <GripVertical size={14} className="text-gray-400" />
          </div>
          
          {/* Layer Preview */}
          <div className={`w-10 h-10 rounded overflow-hidden border ${isSelected ? 'border-blue-300' : isSelectedForFusion ? 'border-purple-300' : 'border-gray-300'}`}>
            {layer.type === 'image' && layer.src ? (
              <img
                src={layer.src}
                alt={layer.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className={`w-full h-full flex items-center justify-center ${isSelected ? 'bg-blue-100' : isSelectedForFusion ? 'bg-purple-100' : 'bg-gray-100'}`}>
                <Icon size={16} className={isSelected ? 'text-blue-600' : isSelectedForFusion ? 'text-purple-600' : 'text-gray-600'} />
              </div>
            )}
          </div>

          {/* Layer Info */}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">{layer.name}</p>
            <p className="text-xs text-gray-500">{Math.round(layer.width)} × {Math.round(layer.height)}</p>
          </div>

          {/* Simple Action Buttons */}
          <div className="flex items-center gap-1">
            {/* Fusion Checkbox */}
            <button
              onClick={(e) => { e.stopPropagation(); onToggleFusionSelection(layer.id); }}
              className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                isSelectedForFusion
                  ? 'bg-purple-500 border-purple-500'
                  : 'border-gray-300 hover:border-purple-400'
              }`}
              title={isSelectedForFusion ? 'Deselect for fusion' : 'Select for fusion'}
            >
              {isSelectedForFusion && <Check size={12} className="text-white" />}
            </button>
            
            {/* Visibility */}
            <button
              onClick={(e) => { e.stopPropagation(); onToggleVisibility(layer.id); }}
              className="p-1.5 rounded hover:bg-gray-100 transition-colors"
              title={layer.visible ? 'Hide' : 'Show'}
            >
              {layer.visible ? <Eye size={14} /> : <EyeOff size={14} />}
            </button>
            
            {/* Remove Background */}
            {layer.type === 'image' && (
              <button
                onClick={(e) => { e.stopPropagation(); onRemoveBgLayer(layer.id);}}
                className={`p-1.5 rounded transition-colors ${
                  removingBg === layer.id
                    ? 'bg-green-200 text-green-700 animate-pulse'
                    : 'hover:bg-green-100 text-green-600'
                }`}
                title={removingBg === layer.id ? 'Removing Background...' : 'Remove Background'}
                disabled={removingBg === layer.id}
              >
                {removingBg === layer.id ? (
                  <Banana size={14} className="animate-spin" />
                ) : (
                  <Banana size={14} />
                )}
              </button>
            )}
            
            {/* Delete */}
            <button
              onClick={(e) => { e.stopPropagation(); onDeleteLayer(layer.id); }}
              className="p-1.5 rounded hover:bg-red-100 text-red-500 transition-colors"
              title="Delete"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
        
        {/* Text editing controls */}
        {isSelected && layer.type === 'text' && (
          <div className="mt-3 pt-3 border-t border-gray-200 space-y-3">
            {/* Text Content */}
            <div>
              <label className="text-xs text-gray-600 block mb-1">Text</label>
              <input
                type="text"
                value={layer.text || ''}
                onChange={handleTextChange}
                onClick={(e) => e.stopPropagation()}
                className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter text"
              />
            </div>

            {/* Font Settings Row */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs text-gray-600 block mb-1">Font Size</label>
                <input
                  type="number"
                  value={layer.fontSize || 24}
                  onChange={handleFontSizeChange}
                  onClick={(e) => e.stopPropagation()}
                  min="8"
                  max="200"
                  className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="text-xs text-gray-600 block mb-1">Font Family</label>
                <select
                  value={layer.fontFamily || 'Inter, sans-serif'}
                  onChange={handleFontFamilyChange}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Inter, sans-serif">Inter</option>
                  <option value="Arial, sans-serif">Arial</option>
                  <option value="Helvetica, sans-serif">Helvetica</option>
                  <option value="Times New Roman, serif">Times New Roman</option>
                  <option value="Georgia, serif">Georgia</option>
                  <option value="Courier New, monospace">Courier New</option>
                  <option value="Monaco, monospace">Monaco</option>
                  <option value="Verdana, sans-serif">Verdana</option>
                  <option value="Trebuchet MS, sans-serif">Trebuchet MS</option>
                </select>
              </div>
            </div>

            {/* Color Setting */}
            <div>
              <label className="text-xs text-gray-600 block mb-1">Color</label>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <input
                    type="color"
                    value={layer.fill || '#000000'}
                    onChange={handleColorChange}
                    onClick={(e) => e.stopPropagation()}
                    className="w-10 h-10 border-2 border-gray-300 cursor-pointer shadow-sm hover:border-blue-400 transition-colors"
                  />
                  <div className="absolute inset-0 border-2 border-white pointer-events-none shadow-inner"></div>
                </div>
                <div className="flex-1 relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="text-xs text-gray-400 ml-2">#</span>
                  </div>
                  <input
                    type="text"
                    value={layer.fill || '#000000'}
                    onChange={handleColorChange}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full pl-6 pr-2 py-2 text-sm border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm hover:border-gray-400 transition-colors"
                    placeholder="000000"
                    maxLength={7}
                  />
                </div>
              </div>
            </div>

            {/* Text Style Buttons */}
            <div>
              <label className="text-xs text-gray-600 block mb-1">Text Style</label>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); handleFontWeightChange(layer.fontWeight === 'bold' ? 'normal' : 'bold'); }}
                  className={`flex-1 p-1 text-xs border rounded ${layer.fontWeight === 'bold' ? 'bg-blue-500 text-white border-blue-500' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'}`}
                >
                  <Bold size={12} className="mx-auto" />
                </button>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); handleFontStyleChange(layer.fontStyle === 'italic' ? 'normal' : 'italic'); }}
                  className={`flex-1 p-1 text-xs border rounded ${layer.fontStyle === 'italic' ? 'bg-blue-500 text-white border-blue-500' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'}`}
                >
                  <Italic size={12} className="mx-auto" />
                </button>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); handleTextDecorationChange(layer.textDecoration === 'underline' ? 'none' : 'underline'); }}
                  className={`flex-1 p-1 text-xs border rounded ${layer.textDecoration === 'underline' ? 'bg-blue-500 text-white border-blue-500' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'}`}
                >
                  <Underline size={12} className="mx-auto" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const LayersPanel = ({
  state,
  onStateChange,
  onLayerSelect,
  onToggleVisibility,
  onDeleteLayer,
  onUpdateLayer,
  onRemoveBgLayer,
  removingBg,
  selectedForFusion,
  onToggleFusionSelection
}: LayersPanelProps) => {
  const [activeId, setActiveId] = useState<string | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: (event) => {
        switch (event.code) {
          case 'KeyW':
            return { x: 0, y: -1 };
          case 'KeyS':
            return { x: 0, y: 1 };
          default:
            return undefined;
        }
      },
    })
  );

  const sortedLayers = [...state.layers].sort((a, b) => a.zIndex - b.zIndex);

  const handleDragStart = ({ active }: any) => {
    setActiveId(active.id);
  };

  const handleDragEnd = ({ active, over }: any) => {
    if (!over) {
      setActiveId(null);
      return;
    }

    if (active.id === over.id) {
      setActiveId(null);
      return;
    }

    const oldIndex = sortedLayers.findIndex(l => l.id === active.id);
    const newIndex = sortedLayers.findIndex(l => l.id === over.id);

    if (oldIndex !== newIndex && newIndex !== -1) {
      const newLayers = arrayMove(sortedLayers, oldIndex, newIndex);

      // Update zIndex values based on new order
      const updatedLayers = newLayers.map((layer, index) => ({
        ...layer,
        zIndex: index + 1,
      }));

      onStateChange({
        ...state,
        layers: updatedLayers,
      });
    }

    setActiveId(null);
  };

  const activeLayer = activeId ? sortedLayers.find(l => l.id === activeId) : null;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="w-96 bg-white border-l border-gray-200 flex flex-col shadow-lg">
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-gray-600" />
              <h3 className="font-semibold text-gray-900">Layers</h3>
              <span className="text-xs text-gray-500">({state.layers.length})</span>
            </div>
            {selectedForFusion && selectedForFusion.length > 0 && (
              <div className="flex items-center gap-1 bg-purple-100 text-purple-700 px-2 py-1 rounded-full text-xs">
                <Sparkles className="w-3 h-3" />
                <span>{selectedForFusion.length}</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {sortedLayers.length === 0 ? (
            <div className="text-center py-8">
              <Layers size={24} className="text-gray-300 mx-auto mb-2" />
              <p className="text-sm text-gray-500">No layers yet</p>
              <p className="text-xs text-gray-400">Add elements to get started</p>
            </div>
          ) : (
            <SortableContext items={sortedLayers.map(l => l.id)} strategy={verticalListSortingStrategy}>
              {sortedLayers.map((layer, index) => (
                <div key={layer.id} className={index > 0 ? 'mt-2' : ''}>
                  <SortableLayerItem
                    layer={layer}
                    isSelected={layer.id === state.selectedLayerId}
                    activeId={activeId}
                    onLayerSelect={onLayerSelect}
                    onToggleVisibility={onToggleVisibility}
                    onDeleteLayer={onDeleteLayer}
                    onUpdateLayer={onUpdateLayer}
                    onRemoveBgLayer={onRemoveBgLayer}
                    removingBg={removingBg}
                    selectedForFusion={selectedForFusion}
                    onToggleFusionSelection={onToggleFusionSelection}
                  />
                </div>
              ))}
            </SortableContext>
          )}
        </div>
      </div>
      <DragOverlay>
        {activeLayer ? (
          <div className="bg-white border-2 border-blue-500 rounded-lg p-3 shadow-lg opacity-90">
            <div className="flex items-center gap-3">
              <div className="p-1.5 rounded bg-blue-100">
                <GripVertical size={14} className="text-blue-600" />
              </div>
              <div className="p-1.5 rounded bg-blue-100">
                {activeLayer.type === 'image' ? <ImageIcon size={16} className="text-blue-600" /> :
                  activeLayer.type === 'rectangle' ? <Square size={16} className="text-blue-600" /> :
                    activeLayer.type === 'circle' ? <CircleIcon size={16} className="text-blue-600" /> :
                      <Type size={16} className="text-blue-600" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{activeLayer.name}</p>
                <p className="text-xs text-gray-500">{Math.round(activeLayer.width)} × {Math.round(activeLayer.height)}</p>
              </div>
            </div>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
};

export default LayersPanel;