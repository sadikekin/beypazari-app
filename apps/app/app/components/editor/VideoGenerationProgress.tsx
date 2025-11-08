import React from 'react';
import { X, Download, Loader2 } from 'lucide-react';

interface VideoGenerationProgressProps {
  isOpen: boolean;
  onClose: () => void;
  status: string;
  progress: number;
  videoURL?: string;
}

const VideoGenerationProgress: React.FC<VideoGenerationProgressProps> = ({
  isOpen,
  onClose,
  status,
  progress,
  videoURL
}) => {
  if (!isOpen) return null;

  const getStatusIcon = () => {
    if (progress === 100) {
      return <Download className="w-5 h-5 text-green-500" />;
    }
    return <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />;
  };

  const getStatusColor = () => {
    if (status.includes('Error') || status.includes('Timeout')) {
      return 'text-red-600';
    }
    if (progress === 100) {
      return 'text-green-600';
    }
    return 'text-blue-600';
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            {getStatusIcon()}
            <h3 className="text-lg font-semibold">Video Generation</h3>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={progress > 0 && progress < 100}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          <div className={`text-sm ${getStatusColor()}`}>
            {status}
          </div>

          <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
            <div
              className="bg-blue-500 h-2 rounded-full transition-all duration-300 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="text-xs text-gray-500 text-center">
            {progress}% complete
          </div>

          {progress === 100 && videoURL && (
            <div className="space-y-3">
              <div className="text-sm text-green-600 text-center">
                Video generated successfully!
              </div>
              
              {/* Video player */}
              <div className="w-full">
                <video
                  controls
                  className="w-full rounded-lg border border-gray-200"
                  preload="metadata"
                >
                  <source src={videoURL} type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
              </div>
              
              {/* Download button */}
              <div className="flex justify-center">
                <a
                  href={videoURL}
                  download="generated-video.mp4"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Download Video
                </a>
              </div>
              
              {/* Video URL (collapsible) */}
              <details className="text-xs text-gray-500">
                <summary className="cursor-pointer hover:text-gray-700">
                  View video URL
                </summary>
                <div className="mt-1 break-all">
                  {videoURL}
                </div>
              </details>
            </div>
          )}

          {status.includes('Error') && (
            <div className="text-sm text-red-600 text-center">
              Please try again later.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VideoGenerationProgress;