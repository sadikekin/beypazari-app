import { useCallback, useState } from 'react';
import { useImageEditor } from './useImageEditor';

// Export as image
export const useExportAsImage = () => {
  const { state } = useImageEditor();
  
  const handleExportAsImage = useCallback(() => {
    // Find the Konva stage canvas element
    const canvasElement = document.querySelector('.konvajs-content canvas');
    if (!canvasElement) return;
    
    const dataURL = (canvasElement as HTMLCanvasElement).toDataURL('image/png');
    const link = document.createElement('a');
    link.download = 'image-editor-export.png';
    link.href = dataURL;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [state]);
  
  return { handleExportAsImage };
};

// Export as video using Runware API
export const useExportAsVideo = () => {
  const { state } = useImageEditor();
  const [isVideoGenerating, setIsVideoGenerating] = useState(false);
  const [videoGenerationStatus, setVideoGenerationStatus] = useState<string>('');
  const [videoProgress, setVideoProgress] = useState(0);
  const [videoURL, setVideoURL] = useState<string>('');
  
  // Poll for video generation status
  const pollVideoStatus = useCallback(async (taskUUID: string): Promise<string | null> => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3002';
    
    try {
      console.log('Polling video status for taskUUID:', taskUUID);
      
      const response = await fetch(`${apiUrl}/video/status/${taskUUID}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      console.log('Status check response status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Status check failed:', response.status, errorText);
        throw new Error(`Status check failed: ${response.status}, details: ${errorText}`);
      }
      
      const result = await response.json();
      console.log('Video status check result:', result);
      
      // Handle different response structures
      if (result && Array.isArray(result) && result.length > 0) {
        const videoData = result[0];
        console.log('Video data from response:', videoData);
        
        if (videoData.status === 'success' && videoData.videoURL) {
          console.log('Video generation successful, URL:', videoData.videoURL);
          return videoData.videoURL;
        } else if (videoData.status === 'failed') {
          throw new Error(videoData.errorMessage || 'Video generation failed');
        } else if (videoData.status === 'completed' && videoData.videoURL) {
          console.log('Video generation completed, URL:', videoData.videoURL);
          return videoData.videoURL;
        } else {
          // Still processing
          console.log('Video still processing, status:', videoData.status);
          setVideoGenerationStatus(`Processing... (${videoData.status || 'unknown'})`);
          return null;
        }
      } else if (result.videoURL) {
        // Direct response with videoURL
        console.log('Direct video URL response:', result.videoURL);
        return result.videoURL;
      } else {
        console.log('No video data found in response, still processing');
        setVideoGenerationStatus('Processing...');
        return null;
      }
    } catch (error) {
      console.error('Error polling video status:', error);
      throw error;
    }
  }, []);
  
  const handleExportAsVideo = useCallback(async (prompt: string) => {
    // Find the Konva stage canvas element
    const canvasElement = document.querySelector('.konvajs-content canvas');
    if (!canvasElement) {
      alert('No canvas found to generate video from');
      return;
    }
    
    setIsVideoGenerating(true);
    setVideoGenerationStatus('Submitting request...');
    setVideoProgress(0);
    
    try {
      // Create a temporary canvas to compress the image
      const originalCanvas = canvasElement as HTMLCanvasElement;
      const tempCanvas = document.createElement('canvas');
      const tempCtx = tempCanvas.getContext('2d');
      
      if (!tempCtx) {
        throw new Error('Failed to get canvas context');
      }
      
      // Set the dimensions to the actual canvas dimensions
      tempCanvas.width = originalCanvas.width;
      tempCanvas.height = originalCanvas.height;
      
      // Draw the original canvas to the temporary canvas
      tempCtx.drawImage(originalCanvas, 0, 0);
      
      // Convert to compressed base64 with JPEG format for smaller size
      const dataURL = tempCanvas.toDataURL('image/jpeg', 0.7); // Use JPEG with 70% quality for better compression
      
      // Get the actual dimensions from the canvas
      const actualWidth = originalCanvas.width;
      const actualHeight = originalCanvas.height;
      
      // Calculate supported dimensions for video generation
      const aspectRatio = actualWidth / actualHeight;
      let supportedWidth = 1080;
      let supportedHeight = 1080;
      
      if (Math.abs(aspectRatio - (16/9)) < 0.1) {
        supportedWidth = 1920;
        supportedHeight = 1080;
      } else if (Math.abs(aspectRatio - (9/16)) < 0.1) {
        supportedWidth = 1080;
        supportedHeight = 1920;
      } else if (Math.abs(aspectRatio - 1) < 0.1) {
        supportedWidth = 1080;
        supportedHeight = 1080;
      }
      
      console.log('Video generation request:', {
        originalDimensions: { width: actualWidth, height: actualHeight },
        supportedDimensions: { width: supportedWidth, height: supportedHeight },
        aspectRatio: aspectRatio.toFixed(2)
      });
      
      // Call the video API endpoint with supported dimensions
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3002';
      const requestBody = {
        image: dataURL.substring(0, 100) + '...', // Log truncated image data
        prompt: prompt,
        width: supportedWidth,
        height: supportedHeight,
      };
      
      console.log('Sending video generation request:', {
        url: `${apiUrl}/video`,
        method: 'POST',
        body: requestBody
      });
      
      const response = await fetch(`${apiUrl}/video`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          image: dataURL,
          prompt: prompt,
          width: supportedWidth,
          height: supportedHeight,
        }),
      });
      
      console.log('Video API response status:', response.status);
      console.log('Video API response headers:', Object.fromEntries(response.headers.entries()));
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Video API error response:', errorText);
        throw new Error(`HTTP error! status: ${response.status}, details: ${errorText}`);
      }
      
      const result = await response.json();
      console.log('Video API response:', result);
      
      if (result.error) {
        throw new Error(result.error || 'Failed to generate video');
      }
      
      if (result.success && result.videoURL) {
        // Video is ready immediately
        setVideoProgress(100);
        setVideoGenerationStatus('Video ready!');
        setVideoURL(result.videoURL);
        
        // Don't auto-download, let user decide
        // Keep the modal open so user can view and download
        
      } else if (result.success && result.taskUUID) {
        // Start polling for video completion
        setVideoGenerationStatus('Processing video...');
        setVideoProgress(20);
        
        const pollInterval = setInterval(async () => {
          try {
            const videoURL = await pollVideoStatus(result.taskUUID);
            
            console.log("Video URL: ", videoURL);

            if (videoURL) {
              // Video is ready
              console.log("Video URL: found", videoURL);
              clearInterval(pollInterval);
              setVideoProgress(100);
              setVideoGenerationStatus('Video ready!');
              setVideoURL(videoURL);
              
              // Don't auto-download, let user decide
              // Keep the modal open so user can view and download
            } else {
              // Update progress
              setVideoProgress(prev => Math.min(prev + 5, 90));
            }
          } catch (error) {
            clearInterval(pollInterval);
            console.error('Error during polling:', error);
            setVideoGenerationStatus(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
            setIsVideoGenerating(false);
          }
        }, 3000); // Poll every 3 seconds
        
        // Set a timeout to stop polling after 5 minutes
        setTimeout(() => {
          clearInterval(pollInterval);
          if (isVideoGenerating) {
            setVideoGenerationStatus('Timeout: Video generation took too long');
            setIsVideoGenerating(false);
          }
        }, 300000); // 5 minutes
        
      } else {
        throw new Error('Video generation failed - no task UUID or video URL returned');
      }
      
    } catch (error) {
      console.error('Error generating video:', error);
      setVideoGenerationStatus(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
      setIsVideoGenerating(false);
    }
  }, [state, isVideoGenerating, pollVideoStatus]);
  
  // Reset video generation state
  const resetVideoState = useCallback(() => {
    console.log('ResetVideoCalled')
    setIsVideoGenerating(false);
    setVideoGenerationStatus('');
    setVideoProgress(0);
    setVideoURL('');
  }, []);

  return {
    handleExportAsVideo,
    isVideoGenerating,
    videoGenerationStatus,
    videoProgress,
    videoURL,
    resetVideoState
  };
};