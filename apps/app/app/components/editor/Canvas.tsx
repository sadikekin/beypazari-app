"use client";

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Stage, Layer as KonvaLayer, Image as KonvaImage, Rect, Text, Circle, Transformer } from 'react-konva';
import { EditorState, Layer } from './types';

type CanvasProps = {
  state: EditorState;
  onStateChange: (state: EditorState) => void;
  onLayerSelect: (layerId: string | null) => void;
};

const Canvas = ({ state, onStateChange, onLayerSelect }: CanvasProps) => {
  const stageRef = useRef<any>(null);
  const transformerRef = useRef<any>(null);
  const [images, setImages] = useState<{ [key: string]: HTMLImageElement }>({});
  const [scale, setScale] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);
  const resizeTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Load images when layers change
  useEffect(() => {
    state.layers.forEach(layer => {
      if (layer.type === 'image' && layer.src && !images[layer.id]) {
        const img = new window.Image();
        img.crossOrigin = 'anonymous'; // Handle CORS issues
        img.onload = () => {
          setImages(prev => ({ ...prev, [layer.id]: img }));
        };
        img.onerror = () => {
          console.error('Failed to load image:', layer.src);
        };
        img.src = layer.src;
      }
    });
  }, [state.layers]);

  // Update transformer when selection changes
  useEffect(() => {
    if (transformerRef.current && state.selectedLayerId) {
      const stage = stageRef.current;
      if (stage) {
        const selectedNode = stage.findOne(`#${state.selectedLayerId}`);
        if (selectedNode) {
          transformerRef.current.nodes([selectedNode]);
          transformerRef.current.getLayer().batchDraw();
        } else {
          transformerRef.current.nodes([]);
        }
      }
    } else if (transformerRef.current) {
      transformerRef.current.nodes([]);
    }
  }, [state.selectedLayerId, state.layers]);

  // Calculate scale to fit canvas in viewport
  const calculateScale = useCallback(() => {
    if (!containerRef.current) return;
    
    // Get actual container dimensions
    const containerRect = containerRef.current.getBoundingClientRect();
    const containerWidth = containerRect.width;
    const containerHeight = containerRect.height;
    
    // Calculate available space (accounting for padding)
    const padding = 32; // 2rem on each side (p-8 class)
    const availableWidth = containerWidth - (padding * 2);
    const availableHeight = containerHeight - (padding * 2);
    
    // Calculate scale ratios
    const scaleX = availableWidth / state.canvasWidth;
    const scaleY = availableHeight / state.canvasHeight;
    
    // Use the smaller scale to ensure the entire canvas fits
    const newScale = Math.min(scaleX, scaleY, 1); // Don't scale up beyond 100%
    
    // Apply minimum scale to prevent canvas from becoming too small
    const finalScale = Math.max(newScale, 0.1); // Minimum scale of 10%
    
    setScale(finalScale);
  }, [state.canvasWidth, state.canvasHeight]);

  // Force recalculation when canvas size changes
  useEffect(() => {
    // Small delay to ensure DOM has updated
    const timeoutId = setTimeout(() => {
      calculateScale();
    }, 50);
    
    return () => clearTimeout(timeoutId);
  }, [state.canvasWidth, state.canvasHeight, calculateScale]);

  // Calculate scale on mount and when dependencies change
  useEffect(() => {
    calculateScale();
  }, [calculateScale]);

  // Handle window resize with debouncing
  useEffect(() => {
    const handleResize = () => {
      // Clear any existing timeout
      if (resizeTimeoutRef.current) {
        clearTimeout(resizeTimeoutRef.current);
      }
      
      // Debounce the resize calculation
      resizeTimeoutRef.current = setTimeout(() => {
        calculateScale();
      }, 150); // 150ms debounce delay
    };

    window.addEventListener('resize', handleResize);
    
    return () => {
      window.removeEventListener('resize', handleResize);
      // Clear timeout on cleanup
      if (resizeTimeoutRef.current) {
        clearTimeout(resizeTimeoutRef.current);
      }
    };
  }, [calculateScale]);

  // Set up ResizeObserver to handle container size changes (e.g., from panel resizing)
  useEffect(() => {
    if (!containerRef.current) return;

    const resizeObserver = new ResizeObserver(() => {
      // Debounce the resize observer callback
      if (resizeTimeoutRef.current) {
        clearTimeout(resizeTimeoutRef.current);
      }
      
      resizeTimeoutRef.current = setTimeout(() => {
        calculateScale();
      }, 100);
    });

    resizeObserver.observe(containerRef.current);

    return () => {
      resizeObserver.disconnect();
      if (resizeTimeoutRef.current) {
        clearTimeout(resizeTimeoutRef.current);
      }
    };
  }, [calculateScale]);

  const handleStageClick = (e: any) => {
    // Check if clicked on empty space
    if (e.target === e.target.getStage()) {
      onLayerSelect(null);
    }
  };

  const handleLayerClick = (layerId: string) => {
    onLayerSelect(layerId);
  };

  const handleLayerDragEnd = (layerId: string, e: any) => {
    const newLayers = state.layers.map(layer =>
      layer.id === layerId
        ? { ...layer, x: e.target.x(), y: e.target.y() }
        : layer
    );

    onStateChange({
      ...state,
      layers: newLayers,
    });
  };

  const handleTransformEnd = (layerId: string, e: any) => {
    const node = e.target;
    const newLayers = state.layers.map(layer =>
      layer.id === layerId
        ? {
          ...layer,
          x: node.x(),
          y: node.y(),
          rotation: node.rotation(),
          scaleX: node.scaleX(),
          scaleY: node.scaleY(),
        }
        : layer
    );

    onStateChange({
      ...state,
      layers: newLayers,
    });
  };

  const renderLayer = (layer: Layer) => {
    const isSelected = layer.id === state.selectedLayerId;
    const commonProps = {
      id: layer.id,
      x: layer.x,
      y: layer.y,
      opacity: layer.opacity,
      visible: layer.visible,
      draggable: true,
      onClick: () => handleLayerClick(layer.id),
      onTap: () => handleLayerClick(layer.id),
      onDragEnd: (e: any) => handleLayerDragEnd(layer.id, e),
      onTransformEnd: (e: any) => handleTransformEnd(layer.id, e),
    };

    switch (layer.type) {
      case 'image':
        return (
          <KonvaImage
            key={layer.id}
            {...commonProps}
            image={images[layer.id]}
            width={layer.width}
            height={layer.height}
          />
        );
      case 'rectangle':
        return (
          <Rect
            key={layer.id}
            {...commonProps}
            width={layer.width}
            height={layer.height}
            fill={layer.fill || '#3b82f6'}
          />
        );
      case 'circle':
        return (
          <Circle
            key={layer.id}
            {...commonProps}
            radius={layer.width / 2}
            fill={layer.fill || '#3b82f6'}
          />
        );
      case 'text':
        // Build the fontStyle string based on the layer properties
        let fontStyle = '';
        if (layer.fontStyle === 'italic') {
          fontStyle = 'italic';
        }
        if (layer.fontWeight === 'bold') {
          fontStyle = fontStyle ? 'italic bold' : 'bold';
        }
        if (!fontStyle) {
          fontStyle = 'normal';
        }

        return (
          <Text
            key={layer.id}
            {...commonProps}
            text={layer.text || 'Text'}
            fontSize={layer.fontSize || 24}
            fontFamily={layer.fontFamily || 'Inter, sans-serif'}
            fill={layer.fill || '#000000'}
            fontStyle={fontStyle}
            textDecoration={layer.textDecoration || 'none'}
          />
        );
      default:
        return null;
    }
  };

  const sortedLayers = [...state.layers].sort((a, b) => a.zIndex - b.zIndex);

  return (
    <div
      ref={containerRef}
      className="flex-1 flex items-center justify-center p-8 overflow-auto relative"
      style={{ minHeight: '100%' }}
    >
      <div
        className="bg-white shadow-xl rounded-lg overflow-hidden transition-all duration-200 ease-out"
        style={{
          backgroundImage: state.isTransparent
            ? 'repeating-conic-gradient(#f0f0f0 0% 25%, transparent 0% 50%) 50% / 20px 20px'
            : 'none',
          backgroundColor: state.isTransparent ? 'white' : state.backgroundColor,
          transform: `scale(${scale})`,
          transformOrigin: 'center',
          width: `${state.canvasWidth}px`,
          height: `${state.canvasHeight}px`,
          maxWidth: '100%',
          maxHeight: '100%',
        }}
      >
        <Stage
          ref={stageRef}
          width={state.canvasWidth}
          height={state.canvasHeight}
          onClick={handleStageClick}
          onTap={handleStageClick}
          scaleX={1}
          scaleY={1}
        >
          <KonvaLayer>
            {sortedLayers.map(renderLayer)}
            {state.selectedLayerId && (
              <Transformer
                ref={transformerRef}
                resizeEnabled={true}
                rotateEnabled={true}
              />
            )}
          </KonvaLayer>
        </Stage>
      </div>
    </div>
  );
};

export default Canvas;