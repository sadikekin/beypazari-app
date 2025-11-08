import React, { useState, useRef, useCallback, useEffect } from 'react';
import { EditorState, Layer } from './types';
import { LayerManager } from './LayerManager';
import TopToolbar from './TopToolbar';
import Canvas from './Canvas';
import LayersPanel from './LayersPanel';
import { useExportAsImage, useExportAsVideo } from './hooks/useExport';
import { useImageEditor } from './hooks/useImageEditor';
import VideoGenerationProgress from './VideoGenerationProgress';
import { useImageUpload } from './hooks/useImageUpload';
import { useAddLayer, useDeleteLayer, useToggleVisibility, useUpdateLayer, useLayerSelect, useRemoveBgLayer } from './hooks/useLayers';
import { useImageFusion } from './hooks/useImageFusion';
import ImageFusionPanel from './ImageFusionPanel';


// Main Component
const ImageEditor = () => {
  const {
    fileInputRef,
    showLayersPanel,
    setShowLayersPanel,
    state,
    setState,
    addImageFromUrl
  } = useImageEditor();

  const {
    addLayer
  } = useAddLayer(state, setState);

  const {
    deleteLayer
  } = useDeleteLayer(state, setState);

  const {
    toggleVisibility
  } = useToggleVisibility(state, setState);

  const {
    updateLayer
  } = useUpdateLayer(state, setState);


  const {
    handleLayerSelect
  } = useLayerSelect(setState);

  const {
    removeBgLayer,
    removingBg
  } = useRemoveBgLayer(state, setState);

  const {
    fusionState,
    toggleLayerSelection,
    updatePrompt,
    updateModel,
    updateNumberOfResults,
    generateFusion,
    addFusionResultAsLayer,
    resetFusion
  } = useImageFusion(state, setState);

  const [showFusionPanel, setShowFusionPanel] = useState(false);


  const {
    handleImageUpload
  } = useImageUpload(fileInputRef, state, setState);

  const {
    handleExportAsImage
  } = useExportAsImage();

  const {
    handleExportAsVideo,
    isVideoGenerating,
    videoGenerationStatus,
    videoProgress,
    videoURL,
    resetVideoState
  } = useExportAsVideo();

  // State change
  const handleStateChange = useCallback((newState: EditorState) => {
    setState(newState);
  }, []);

  // Handle canvas size change
  const handleCanvasSizeChange = useCallback((width: number, height: number) => {
    setState(prevState => {
      const newState = {
        ...prevState,
        canvasWidth: width,
        canvasHeight: height,
      };
      // Save to history
      const { history, historyIndex, ...stateWithoutHistory } = newState;
      const newHistory = prevState.historyIndex >= 0
        ? prevState.history.slice(0, prevState.historyIndex + 1)
        : [];
      const historyEntry = {
        ...stateWithoutHistory,
        history: [],
        historyIndex: 0
      };
      newHistory.push(historyEntry);
      return { ...newState, history: newHistory, historyIndex: newHistory.length - 1 };
    });
  }, []);

  // Handle adding image from URL to canvas
  const handleAddImageToCanvas = useCallback((imageUrl: string) => {
    addImageFromUrl(imageUrl);
    // Also call the parent callback if provided
    }, [addImageFromUrl]);

  // Listen for custom event to add images from chat
  useEffect(() => {
    const handleAddImageEvent = (event: CustomEvent) => {
      if (event.detail && event.detail.imageUrl) {
        handleAddImageToCanvas(event.detail.imageUrl);
      }
    };

    // Add event listener
    window.addEventListener('addImageToCanvas', handleAddImageEvent as EventListener);

    // Clean up event listener on unmount
    return () => {
      window.removeEventListener('addImageToCanvas', handleAddImageEvent as EventListener);
    };
  }, [handleAddImageToCanvas]);

  return (
    <div className="h-screen w-full flex flex-col bg-gray-50">
      {/* Top Toolbar */}
      <TopToolbar
        state={state}
        onAddLayer={(type) => {
          if (type === 'image') {
            // Trigger file input click for image upload
            fileInputRef.current?.click();
          } else {
            addLayer(type);
          }
        }}
        onUndo={() => {
          if (state.historyIndex > 0) {
            const previousState = state.history[state.historyIndex - 1];
            setState({ ...previousState, history: state.history, historyIndex: state.historyIndex - 1 });
          }
        }}
        onRedo={() => {
          if (state.historyIndex < state.history.length - 1) {
            const nextState = state.history[state.historyIndex + 1];
            setState({ ...nextState, history: state.history, historyIndex: state.historyIndex + 1 });
          }
        }}
        onToggleLayersPanel={() => setShowLayersPanel(!showLayersPanel)}
        showLayersPanel={showLayersPanel}
        onExportAsImage={handleExportAsImage}
        onExportAsVideo={handleExportAsVideo}
        isVideoGenerating={isVideoGenerating}
        onCanvasSizeChange={handleCanvasSizeChange}
        onToggleFusionPanel={() => setShowFusionPanel(!showFusionPanel)}
        showFusionPanel={showFusionPanel}
      />
      
      <VideoGenerationProgress
        isOpen={isVideoGenerating}
        onClose={() => {
          // Allow closing if video is ready (progress is 100)
          if (videoProgress === 100) {
            // Reset video generation state
            resetVideoState();
          }
        }}
        status={videoGenerationStatus}
        progress={videoProgress}
        videoURL={videoURL}
      />

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Canvas Area */}
        <Canvas
          state={state}
          onStateChange={handleStateChange}
          onLayerSelect={handleLayerSelect}
        />

        {/* Layers Panel */}
        {showLayersPanel && (
          <LayersPanel
            state={state}
            onStateChange={handleStateChange}
            onLayerSelect={handleLayerSelect}
            onToggleVisibility={toggleVisibility}
            onDeleteLayer={deleteLayer}
            onUpdateLayer={updateLayer}
            onRemoveBgLayer={removeBgLayer}
            removingBg={removingBg}
            selectedForFusion={fusionState.selectedLayers}
            onToggleFusionSelection={toggleLayerSelection}
          />
        )}
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageUpload}
        className="hidden"
      />

      {/* Image Fusion Panel */}
      <ImageFusionPanel
        isOpen={showFusionPanel}
        onClose={() => setShowFusionPanel(false)}
        selectedLayers={fusionState.selectedLayers}
        onToggleLayerSelection={toggleLayerSelection}
        layers={state.layers}
        prompt={fusionState.prompt}
        onPromptChange={updatePrompt}
        model={fusionState.model}
        onModelChange={updateModel}
        numberOfResults={fusionState.numberOfResults}
        onNumberOfResultsChange={updateNumberOfResults}
        isGenerating={fusionState.isGenerating}
        error={fusionState.error}
        result={fusionState.result}
        onGenerateFusion={generateFusion}
        onAddFusionResultAsLayer={addFusionResultAsLayer}
        onReset={resetFusion}
      />
    </div>
  );
};

export default ImageEditor;