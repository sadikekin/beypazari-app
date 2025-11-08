import { useCallback } from 'react';
import { EditorState } from '../types';
import { useImageEditor } from './useImageEditor';

// Handle image upload
export const useImageUpload = (
  fileInputRef: React.RefObject<HTMLInputElement | null>,
  state: EditorState,
  setState: React.Dispatch<React.SetStateAction<EditorState>>
) => {
  const { saveToHistory, createLayer } = useImageEditor();
  
  const handleImageUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new window.Image();
      img.onload = () => {
        const maxZIndex = Math.max(0, ...state.layers.map(l => l.zIndex));
        const scale = Math.min(300 / img.width, 300 / img.height, 1);
        const newLayer = createLayer('image', 50, 50, img.width * scale, img.height * scale, {
          src: event.target?.result as string,
          zIndex: maxZIndex + 1,
        });

        const newState = {
          ...state,
          layers: [...state.layers, newLayer],
          selectedLayerId: newLayer.id,
        };
        const stateWithHistory = saveToHistory(newState);
        setState(stateWithHistory);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);

    if (fileInputRef.current) fileInputRef.current.value = '';
  }, [state, setState, saveToHistory, createLayer, fileInputRef]);
  
  return { handleImageUpload };
};