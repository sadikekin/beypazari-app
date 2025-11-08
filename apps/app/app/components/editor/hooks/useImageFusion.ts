import { useState, useCallback } from 'react';
import { EditorState, Layer } from '../types';
import { env } from "@/keys";

type FusionState = {
  isGenerating: boolean;
  error: string | null;
  result: string | null;
  prompt: string;
  selectedLayers: string[];
  model: string;
  numberOfResults: number;
};

export const useImageFusion = (state: EditorState, setState: React.Dispatch<React.SetStateAction<EditorState>>) => {
  const [fusionState, setFusionState] = useState<FusionState>({
    isGenerating: false,
    error: null,
    result: null,
    prompt: '',
    selectedLayers: [],
    model: 'google:4@1',
    numberOfResults: 1,
  });

  const toggleLayerSelection = useCallback((layerId: string) => {
    setFusionState(prev => ({
      ...prev,
      selectedLayers: prev.selectedLayers.includes(layerId)
        ? prev.selectedLayers.filter(id => id !== layerId)
        : [...prev.selectedLayers, layerId],
      error: null, // Clear error when selection changes
    }));
  }, []);

  const updatePrompt = useCallback((prompt: string) => {
    setFusionState(prev => ({
      ...prev,
      prompt,
      error: null, // Clear error when prompt changes
    }));
  }, []);

  const updateModel = useCallback((model: string) => {
    setFusionState(prev => ({
      ...prev,
      model,
    }));
  }, []);

  const updateNumberOfResults = useCallback((numberOfResults: number) => {
    setFusionState(prev => ({
      ...prev,
      numberOfResults,
    }));
  }, []);

  const generateFusion = useCallback(async () => {
    const { selectedLayers, prompt, model, numberOfResults } = fusionState;

    // Validation
    if (selectedLayers.length < 2) {
      setFusionState(prev => ({
        ...prev,
        error: 'Please select at least 2 layers for fusion',
      }));
      return;
    }

    if (!prompt.trim()) {
      setFusionState(prev => ({
        ...prev,
        error: 'Please provide a descriptive prompt for the fusion',
      }));
      return;
    }

    // Get the selected layers and extract their image data
    const selectedLayerObjects = state.layers.filter(layer => selectedLayers.includes(layer.id));
    const imageLayers = selectedLayerObjects.filter(layer => layer.type === 'image' && layer.src);

    if (imageLayers.length < 2) {
      setFusionState(prev => ({
        ...prev,
        error: 'Please select at least 2 image layers with valid image data',
      }));
      return;
    }

    // Extract base64 image data from layers
    const images = imageLayers.map(layer => {
      // If the src is already a base64 data URL, extract the base64 part
      if (layer.src && typeof layer.src === 'string' && layer.src.startsWith('data:image/')) {
        return layer.src.split(',')[1];
      }
      // Otherwise, assume it's already base64
      return layer.src || '';
    }).filter(Boolean);

    if (images.length < 2) {
      setFusionState(prev => ({
        ...prev,
        error: 'Could not extract valid image data from selected layers',
      }));
      return;
    }

    try {
      setFusionState(prev => ({
        ...prev,
        isGenerating: true,
        error: null,
        result: null,
      }));

      const response = await fetch(`${env.NEXT_PUBLIC_API_URL}/image/imagefusion`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          images,
          prompt: prompt.trim(),
          model,
          numberOfResults,
          outputType: 'base64Data',
          outputFormat: 'PNG',
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Failed to generate fusion: ${response.statusText}`);
      }

      const data = await response.json();

      if (!data.result || data.result.length === 0) {
        throw new Error('No fusion results were generated');
      }

      // Use the first result
      const fusedImageData = data.result[0];

      setFusionState(prev => ({
        ...prev,
        isGenerating: false,
        result: `data:image/png;base64,${fusedImageData}`,
      }));

    } catch (error) {
      console.error('Error generating image fusion:', error);
      setFusionState(prev => ({
        ...prev,
        isGenerating: false,
        error: error instanceof Error ? error.message : 'An unknown error occurred',
      }));
    }
  }, [fusionState, state.layers]);

  const addFusionResultAsLayer = useCallback(() => {
    if (!fusionState.result) return;

    // Create a new layer with the fusion result
    const maxZIndex = Math.max(0, ...state.layers.map(l => l.zIndex));
    const centerX = state.canvasWidth / 2 - 150;
    const centerY = state.canvasHeight / 2 - 150;

    const fusionLayer: Layer = {
      id: `fusion-${Date.now()}`,
      name: `Fusion Result`,
      type: 'image',
      visible: true,
      opacity: 1,
      x: centerX,
      y: centerY,
      width: 300,
      height: 300,
      rotation: 0,
      scaleX: 1,
      scaleY: 1,
      src: fusionState.result,
      zIndex: maxZIndex + 1,
    };

    setState(prevState => ({
      ...prevState,
      layers: [...prevState.layers, fusionLayer],
      selectedLayerId: fusionLayer.id,
    }));

    // Clear the fusion result after adding it as a layer
    setFusionState(prev => ({
      ...prev,
      result: null,
    }));
  }, [fusionState.result, state.canvasWidth, state.canvasHeight, state.layers, setState]);

  const resetFusion = useCallback(() => {
    setFusionState({
      isGenerating: false,
      error: null,
      result: null,
      prompt: '',
      selectedLayers: [],
      model: 'google:4@1',
      numberOfResults: 1,
    });
  }, []);

  return {
    // State
    fusionState,
    
    // Actions
    toggleLayerSelection,
    updatePrompt,
    updateModel,
    updateNumberOfResults,
    generateFusion,
    addFusionResultAsLayer,
    resetFusion,
  };
};