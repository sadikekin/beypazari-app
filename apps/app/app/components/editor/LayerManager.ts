import { Layer, ImageEditorState } from './types';

export class LayerManager {
  static createLayer(
    type: Layer['type'],
    x: number = 0,
    y: number = 0,
    width: number = 100,
    height: number = 100,
    options: Partial<Layer> = {}
  ): Layer {
    return {
      id: `layer-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: `${type.charAt(0).toUpperCase() + type.slice(1)} Layer`,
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
    };
  }

  static addLayer(state: ImageEditorState, layer: Layer): ImageEditorState {
    const maxZIndex = Math.max(0, ...state.layers.map(l => l.zIndex));
    const newLayer = { ...layer, zIndex: maxZIndex + 1 };
    return {
      ...state,
      layers: [...state.layers, newLayer],
      selectedLayerId: newLayer.id,
    };
  }

  static removeLayer(state: ImageEditorState, layerId: string): ImageEditorState {
    const newLayers = state.layers.filter(l => l.id !== layerId);
    const newSelectedId = state.selectedLayerId === layerId 
      ? (newLayers.length > 0 ? newLayers[0].id : null)
      : state.selectedLayerId;
    
    return {
      ...state,
      layers: newLayers,
      selectedLayerId: newSelectedId,
    };
  }

  static updateLayer(state: ImageEditorState, layerId: string, updates: Partial<Layer>): ImageEditorState {
    return {
      ...state,
      layers: state.layers.map(layer =>
        layer.id === layerId ? { ...layer, ...updates } : layer
      ),
    };
  }

  static moveLayer(state: ImageEditorState, layerId: string, direction: 'up' | 'down' | 'top' | 'bottom'): ImageEditorState {
    const layers = [...state.layers];
    const layerIndex = layers.findIndex(l => l.id === layerId);
    
    if (layerIndex === -1) return state;
    
    const layer = layers[layerIndex];
    
    switch (direction) {
      case 'up': {
        if (layerIndex < layers.length - 1) {
          const nextLayer = layers[layerIndex + 1];
          layers[layerIndex] = { ...layer, zIndex: nextLayer.zIndex };
          layers[layerIndex + 1] = { ...nextLayer, zIndex: layer.zIndex };
        }
        break;
      }
      case 'down': {
        if (layerIndex > 0) {
          const prevLayer = layers[layerIndex - 1];
          layers[layerIndex] = { ...layer, zIndex: prevLayer.zIndex };
          layers[layerIndex - 1] = { ...prevLayer, zIndex: layer.zIndex };
        }
        break;
      }
      case 'top': {
        const maxZIndex = Math.max(...layers.map(l => l.zIndex));
        layers[layerIndex] = { ...layer, zIndex: maxZIndex + 1 };
        break;
      }
      case 'bottom': {
        const minZIndex = Math.min(...layers.map(l => l.zIndex));
        layers[layerIndex] = { ...layer, zIndex: minZIndex - 1 };
        break;
      }
    }
    
    return {
      ...state,
      layers: layers.sort((a, b) => a.zIndex - b.zIndex),
    };
  }


  static toggleLayerVisibility(state: ImageEditorState, layerId: string): ImageEditorState {
    return this.updateLayer(state, layerId, {
      visible: !state.layers.find(l => l.id === layerId)?.visible,
    });
  }

  static getSelectedLayer(state: ImageEditorState): Layer | null {
    return state.layers.find(l => l.id === state.selectedLayerId) || null;
  }
}