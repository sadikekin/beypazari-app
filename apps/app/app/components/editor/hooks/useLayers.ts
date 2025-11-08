import { useCallback, useState } from 'react';
import { EditorState, Layer } from '../types';
import { useImageEditor } from './useImageEditor';
import { env } from "@/keys";

// Add layer
export const useAddLayer = (state: EditorState, setState: React.Dispatch<React.SetStateAction<EditorState>>) => {
  const { saveToHistory, createLayer } = useImageEditor();
  
  const addLayer = useCallback((type: Layer['type']) => {
    if (type === 'image') {
      // This will be handled by the image upload functionality
      return;
    }

    const centerX = state.canvasWidth / 2 - 50;
    const centerY = state.canvasHeight / 2 - 50;
    const maxZIndex = Math.max(0, ...state.layers.map(l => l.zIndex));

    let newLayer: Layer;
    if (type === 'text') {
      newLayer = createLayer(type, centerX, centerY, 150, 40, {
        text: 'Text',
        fontSize: 24,
        fontFamily: 'Inter, sans-serif',
        fill: '#000000',
        zIndex: maxZIndex + 1,
      });
    } else if (type === 'circle') {
      newLayer = createLayer(type, centerX, centerY, 100, 100, {
        fill: '#3b82f6',
        zIndex: maxZIndex + 1,
      });
    } else {
      newLayer = createLayer(type, centerX, centerY, 100, 100, {
        fill: '#3b82f6',
        zIndex: maxZIndex + 1,
      });
    }

    const newState = {
      ...state,
      layers: [...state.layers, newLayer],
      selectedLayerId: newLayer.id,
    };
    const stateWithHistory = saveToHistory(newState);
    setState(stateWithHistory);
  }, [state, setState, saveToHistory, createLayer]);
  
  return { addLayer };
};

// Delete layer
export const useDeleteLayer = (state: EditorState, setState: React.Dispatch<React.SetStateAction<EditorState>>) => {
  const { saveToHistory } = useImageEditor();
  
  const deleteLayer = useCallback((layerId?: string) => {
    const idToDelete = layerId || state.selectedLayerId;
    if (!idToDelete) return;

    const newLayers = state.layers.filter(l => l.id !== idToDelete);
    const newState = {
      ...state,
      layers: newLayers,
      selectedLayerId: state.selectedLayerId === idToDelete ? null : state.selectedLayerId,
    };
    const stateWithHistory = saveToHistory(newState);
    setState(stateWithHistory);
  }, [state, setState, saveToHistory]);
  
  return { deleteLayer };
};

// Toggle visibility
export const useToggleVisibility = (state: EditorState, setState: React.Dispatch<React.SetStateAction<EditorState>>) => {
  const toggleVisibility = useCallback((layerId: string) => {
    const newState = {
      ...state,
      layers: state.layers.map(l =>
        l.id === layerId ? { ...l, visible: !l.visible } : l
      ),
    };
    setState(newState);
  }, [state, setState]);
  
  return { toggleVisibility };
};

// Update layer
export const useUpdateLayer = (state: EditorState, setState: React.Dispatch<React.SetStateAction<EditorState>>) => {
  const updateLayer = useCallback((layerId: string, updates: Partial<Layer>) => {
    const newState = {
      ...state,
      layers: state.layers.map(layer =>
        layer.id === layerId ? { ...layer, ...updates } : layer
      ),
    };
    setState(newState);
  }, [state, setState]);
  
  return { updateLayer };
};


// Layer selection
export const useLayerSelect = (setState: React.Dispatch<React.SetStateAction<EditorState>>) => {
  const handleLayerSelect = useCallback((layerId: string | null) => {
    setState(prevState => ({ ...prevState, selectedLayerId: layerId }));
  }, [setState]);
  
  return { handleLayerSelect };
};

// RemoveBgLayer
export const useRemoveBgLayer = (state: EditorState, setState: React.Dispatch<React.SetStateAction<EditorState>>) => {
  const { saveToHistory, createLayer } = useImageEditor();
  const [removingBg, setRemovingBg] = useState<string | null>(null);
  
  const removeBgLayer = useCallback(
    async (layerId: string) => {
      const layer = state.layers.find(l => l.id === layerId);
      if (!layer) return;

      try {
        setRemovingBg(layerId);

        const response = await fetch(`${env.NEXT_PUBLIC_API_URL}/image/removebg`,{
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ src: layer.src }),
        });

        if (!response.ok) {
          throw new Error(`Failed to remove background: ${response.statusText}`);
        }

        const data = await response.json();
        
        const maxZIndex = Math.max(0, ...state.layers.map(l => l.zIndex));
        
        const duplicated = createLayer(layer.type, layer.x + 20, layer.y + 20, layer.width, layer.height, {
          ...layer,
          name: `${layer.name} removed bg`,
          zIndex: maxZIndex + 1,
          src: `data:image/png;base64,${data["result"]}`,
          id:`${layer.id}-bg-removed`  
        });
    
        const newState = {
          ...state,
          layers: [...state.layers, duplicated],
          selectedLayerId: duplicated.id,
        };
        const stateWithHistory = saveToHistory(newState);
        setState(stateWithHistory);

      } catch (error) {
        console.error('Error removing background:', error);
      } finally {
        setRemovingBg(null);
      }
    },
    [state, setState, saveToHistory, createLayer]
  );
  
  return { removeBgLayer, removingBg };
};