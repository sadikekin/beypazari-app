import { useState, useRef, useCallback } from 'react';
import { EditorState, Layer } from '../types';

// Layer creation helper
export const createLayer = (
  type: Layer['type'],
  x = 0,
  y = 0,
  width = 100,
  height = 100,
  options: Partial<Layer> = {}
): Layer => ({
  id: `layer-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
  name: `${type.charAt(0).toUpperCase() + type.slice(1)}`,
  type,
  visible: true,
  opacity: 1,
  x,
  y,
  width,
  height,
  rotation: 0,
  scaleX: 1,
  scaleY: 1,
  zIndex: 0,
  ...options,
});

// Main editor hook
export const useImageEditor = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showLayersPanel, setShowLayersPanel] = useState(true);

  const initialState: EditorState = {
    layers: [],
    selectedLayerId: null,
    canvasWidth: 1080,
    canvasHeight: 1080,
    backgroundColor: '#ffffff',
    isTransparent: false,
    tool: 'draw',
    history: [],
    historyIndex: -1, // Start with -1 to indicate no history yet
  };

  const [state, setState] = useState<EditorState>(initialState);

  // Save to history
  const saveToHistory = useCallback((currentState: EditorState) => {
    // Create a clean state without history to avoid circular references
    const { history, historyIndex, ...stateWithoutHistory } = currentState;
    const newHistory = currentState.historyIndex >= 0
      ? currentState.history.slice(0, currentState.historyIndex + 1)
      : [];
    // Add the history properties back to the state for the history entry
    const historyEntry = {
      ...stateWithoutHistory,
      history: [],
      historyIndex: 0
    };
    newHistory.push(historyEntry);
    return { ...currentState, history: newHistory, historyIndex: newHistory.length - 1 };
  }, []);

  // Add image from URL
  const addImageFromUrl = useCallback((imageUrl: string, currentState?: EditorState) => {
    const currentStateToUse = currentState || state;
    
    // Create a new image element to get dimensions
    const img = new window.Image();
    img.crossOrigin = 'anonymous'; // Handle CORS issues
    
    img.onload = () => {
      const maxZIndex = Math.max(0, ...currentStateToUse.layers.map(l => l.zIndex));
      const scale = Math.min(300 / img.width, 300 / img.height, 1);
      const newLayer = createLayer('image', 50, 50, img.width * scale, img.height * scale, {
        src: imageUrl,
        zIndex: maxZIndex + 1,
      });

      const newState = {
        ...currentStateToUse,
        layers: [...currentStateToUse.layers, newLayer],
        selectedLayerId: newLayer.id,
      };
      const stateWithHistory = saveToHistory(newState);
      setState(stateWithHistory);
    };
    
    img.onerror = () => {
      console.error('Failed to load image from URL:', imageUrl);
    };
    
    img.src = imageUrl;
  }, [state, setState, saveToHistory, createLayer]);

  return {
    fileInputRef,
    showLayersPanel,
    setShowLayersPanel,
    state,
    setState,
    saveToHistory,
    createLayer,
    addImageFromUrl,
  };
};