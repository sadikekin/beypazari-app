"use client";

import React, { useState } from 'react';
import {
  Sparkles,
  X,
  Check,
  Image as ImageIcon,
} from 'lucide-react';
import { Button } from '@repo/design-system/components/ui/button';
import { Textarea } from '@repo/design-system/components/ui/textarea';

type ImageFusionPanelProps = {
  isOpen: boolean;
  onClose: () => void;
  selectedLayers: string[];
  onToggleLayerSelection: (layerId: string) => void;
  layers: any[];
  prompt: string;
  onPromptChange: (prompt: string) => void;
  model: string;
  onModelChange: (model: string) => void;
  numberOfResults: number;
  onNumberOfResultsChange: (numberOfResults: number) => void;
  isGenerating: boolean;
  error: string | null;
  result: string | null;
  onGenerateFusion: () => void;
  onAddFusionResultAsLayer: () => void;
  onReset: () => void;
};

const ImageFusionPanel = ({
  isOpen,
  onClose,
  selectedLayers,
  onToggleLayerSelection,
  layers,
  prompt,
  onPromptChange,
  model,
  onModelChange,
  numberOfResults,
  onNumberOfResultsChange,
  isGenerating,
  error,
  result,
  onGenerateFusion,
  onAddFusionResultAsLayer,
  onReset
}: ImageFusionPanelProps) => {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const imageLayers = layers.filter(layer => layer.type === 'image' && layer.src);
  const selectedImageLayers = imageLayers.filter(layer => selectedLayers.includes(layer.id));

  const examplePrompts = [
    {
      title: "Person + Object",
      text: "From the person in Image 1 and the object in Image 2, create a realistic composition where the person is naturally holding the object. Maintain the person's appearance and the object's details with natural lighting and proper interaction."
    },
    {
      title: "Landscape + Architecture",
      text: "Combine the landscape from Image 1 with the architectural elements from Image 2 to create a seamless composite. The lighting should match between both images, with the architecture naturally integrated into the landscape."
    },
    {
      title: "Creative Fusion",
      text: "Merge the artistic styles and subjects from both images to create a unique artistic composition. Blend the colors, textures, and themes while maintaining visual harmony and artistic coherence."
    }
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-600" />
            <h2 className="text-lg font-semibold">Image Fusion</h2>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="space-y-4">
            {/* Layer Selection */}
            <div>
              <h3 className="text-sm font-medium mb-3">Select Images</h3>
              {imageLayers.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <ImageIcon className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p>No images available</p>
                  <p className="text-xs">Add images to your canvas first</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 mb-4">
                  {imageLayers.map(layer => (
                    <div
                      key={layer.id}
                      className={`relative p-3 rounded-lg border cursor-pointer transition-all ${
                        selectedLayers.includes(layer.id)
                          ? 'border-purple-500 bg-purple-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => onToggleLayerSelection(layer.id)}
                    >
                      {selectedLayers.includes(layer.id) && (
                        <div className="absolute top-1 right-1 bg-purple-500 rounded-full p-1">
                          <Check size={10} className="text-white" />
                        </div>
                      )}
                      <img
                        src={layer.src}
                        alt={layer.name}
                        className="w-full h-20 object-cover rounded"
                      />
                      <p className="text-xs mt-1 truncate">{layer.name}</p>
                    </div>
                  ))}
                </div>
              )}
              <div className="text-xs text-gray-500">
                {selectedLayers.length} of {imageLayers.length} selected
                {selectedLayers.length < 2 && selectedLayers.length > 0 && (
                  <span className="text-amber-600 ml-2">Select 1 more to enable fusion</span>
                )}
              </div>
            </div>

            {/* Prompt */}
            <div>
              <h3 className="text-sm font-medium mb-2">Fusion Prompt</h3>
              <Textarea
                placeholder="Describe how to combine the images..."
                value={prompt}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => onPromptChange(e.target.value)}
                className="w-full h-20 resize-none"
              />
            </div>

            {/* Example Prompts */}
            <div>
              <h3 className="text-sm font-medium mb-2">Examples</h3>
              <div className="grid grid-cols-1 gap-2">
                {examplePrompts.map((example, index) => (
                  <button
                    key={index}
                    onClick={() => onPromptChange(example.text)}
                    className="text-left p-2 text-xs bg-gray-50 hover:bg-gray-100 rounded border"
                  >
                    <p className="font-medium">{example.title}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Result */}
            {result && (
              <div>
                <h3 className="text-sm font-medium mb-2">Result</h3>
                <img
                  src={result}
                  alt="Fusion result"
                  className="w-full rounded border"
                />
                <div className="flex gap-2 mt-3">
                  <Button onClick={onAddFusionResultAsLayer} className="flex-1">
                    Add to Canvas
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      const link = document.createElement('a');
                      link.href = result;
                      link.download = `fusion-${Date.now()}.png`;
                      link.click();
                    }}
                  >
                    Download
                  </Button>
                </div>
              </div>
            )}

            {/* Status */}
            {isGenerating && (
              <div className="text-center py-8">
                <Sparkles className="w-6 h-6 animate-spin mx-auto mb-2 text-purple-600" />
                <p className="text-sm font-medium">Generating...</p>
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded p-3">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-4 border-t border-gray-200">
          <Button variant="outline" onClick={onReset} disabled={isGenerating}>
            Reset
          </Button>
          <Button
            onClick={onGenerateFusion}
            disabled={selectedLayers.length < 2 || !prompt.trim() || isGenerating}
          >
            {isGenerating ? 'Generating...' : 'Generate Fusion'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ImageFusionPanel;