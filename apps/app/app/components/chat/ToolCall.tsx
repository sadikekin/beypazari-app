import { useState, useEffect, useRef, useCallback } from "react";
import { Calendar, Settings, CheckCircle, AlertCircle, ChevronDown, ChevronUp } from "lucide-react";

type ToolCallProps = {
  toolName: string;
  state: "input-streaming" | "input-available" | "output-available" | "output-error";
  input?: any;
  output?: any;
  errorText?: string;
  toolCallId: string;
};

const ToolCall = ({ toolName, state, input, output, errorText, toolCallId }: ToolCallProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const processedToolCalls = useRef(new Set<string>());
  
  // Create a unique key for this tool call based on input/output
  const getToolCallKey = useCallback(() => {
    if (input?.prompt) {
      return `${toolName}-${input.prompt}-${output?.imageUrl || ''}`;
    }
    return `${toolName}-${toolCallId}`;
  }, [toolName, input, output, toolCallId]);
  
  // Automatically add generated images to canvas
  useEffect(() => {
    if ((toolName === "generateImage" || toolName === "generateBackgroundImage") &&
        state === "output-available" &&
        output?.imageUrl) {
      
      const toolCallKey = getToolCallKey();
      
      // Check if we've already processed this exact tool call
      if (!processedToolCalls.current.has(toolCallKey)) {
        // Mark this tool call as processed
        processedToolCalls.current.add(toolCallKey);
        
        // Dispatch a custom event to add the image to canvas
        window.dispatchEvent(new CustomEvent('addImageToCanvas', {
          detail: { imageUrl: output.imageUrl }
        }));
      }
    }
  }, [toolName, state, output, getToolCallKey]);

  const getToolIcon = () => {
    switch (toolName) {
      case "generateImage":
        return <div className="w-4 h-4 bg-gradient-to-br from-purple-500 to-pink-500 rounded" />;
      case "generateBackgroundImage":
        return <div className="w-4 h-4 bg-gradient-to-br from-green-500 to-blue-500 rounded" />;
      default:
        return <Settings className="w-4 h-4 text-gray-500" />;
    }
  };

  const getToolName = () => {
    switch (toolName) {
      case "generateImage":
        return "Image Generator";
      case "generateBackgroundImage":
        return "Background Generator";
      default:
        return toolName;
    }
  };

  const getStateColor = () => {
    switch (state) {
      case "input-streaming":
        return "border-blue-200 bg-blue-50";
      case "input-available":
        return "border-yellow-200 bg-yellow-50";
      case "output-available":
        return "border-green-200 bg-green-50";
      case "output-error":
        return "border-red-200 bg-red-50";
      default:
        return "border-gray-200 bg-gray-50";
    }
  };

  const getStateText = () => {
    switch (state) {
      case "input-streaming":
        return "Preparing";
      case "input-available":
        return "Executing";
      case "output-available":
        return "Completed";
      case "output-error":
        return "Error";
      default:
        return "Unknown";
    }
  };

  const getStatusIcon = () => {
    switch (state) {
      case "input-streaming":
        return (
          <div className="flex space-x-1">
            <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce"></div>
            <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
            <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
          </div>
        );
      case "output-available":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "output-error":
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return null;
    }
  };

  return (
    <div className={`border rounded-lg p-3 my-2 shadow-sm transition-all duration-200 ${getStateColor()}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          {getToolIcon()}
          <span className="text-sm font-medium text-gray-700 ml-2">{getToolName()}</span>
        </div>
        <div className="flex items-center space-x-2">
          {getStatusIcon()}
          <span className="text-xs text-gray-500 font-medium">{getStateText()}</span>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-xs text-gray-400 hover:text-gray-600 transition-colors p-1 rounded hover:bg-gray-100"
            aria-label={isExpanded ? "Hide details" : "Show details"}
          >
            {isExpanded ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="mt-3 pt-3 border-t border-gray-200 space-y-2 animate-in">
          {state === "input-available" && input && (
            <div>
              <div className="font-medium text-gray-700 text-sm mb-1">Parameters:</div>
              <div className="bg-white rounded-md border p-2 text-xs">
                {toolName === "generateBackgroundImage" && (
                  <div className="mb-2">
                    <span className="font-medium">Prompt:</span>
                    <span className="ml-2 text-gray-800">{input.prompt}</span>
                  </div>
                )}
                {toolName === "generateBackgroundImage" && (
                  <div className="mb-2">
                    <span className="font-medium">Style:</span>
                    <span className="ml-2 px-2 py-1 bg-gray-100 rounded">{input.style}</span>
                  </div>
                )}
                {toolName === "generateBackgroundImage" && (
                  <div className="mb-2">
                    <span className="font-medium">Dimensions:</span>
                    <span className="ml-2 text-gray-800">{input.width} x {input.height}</span>
                  </div>
                )}
                <pre className="whitespace-pre-wrap text-gray-600">{JSON.stringify(input, null, 2)}</pre>
              </div>
            </div>
          )}

          {state === "output-available" && output && (
            <div>
              <div className="font-medium text-gray-700 text-sm mb-1">Result:</div>
              <div className="bg-white rounded-md border p-2">
                {toolName === "generateImage" && output.imageUrl && (
                  <div>
                    <div className="mb-2">
                      <span className="font-medium">Prompt:</span>
                      <span className="ml-2 text-gray-800">{output.prompt}</span>
                    </div>
                    <div className="mb-2">
                      <span className="font-medium">Status:</span>
                      <span className={`ml-2 px-2 py-1 rounded text-xs ${
                        output.status === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>{output.status}</span>
                    </div>
                    {output.imageUrl && (
                      <div className="mt-3">
                        {output.width && output.height && (
                          <div className="mb-2">
                            <span className="font-medium">Dimensions:</span>
                            <span className="ml-2 text-gray-800">{output.width} x {output.height}</span>
                          </div>
                        )}
                        <img
                          src={output.imageUrl}
                          alt="Generated image"
                          className="max-w-full h-auto rounded border border-gray-200"
                          style={{ maxHeight: '200px' }}
                        />
                      </div>
                    )}
                  </div>
                )}
                {toolName === "generateBackgroundImage" && output.imageUrl && (
                  <div>
                    <div className="mb-2">
                      <span className="font-medium">Prompt:</span>
                      <span className="ml-2 text-gray-800">{output.prompt}</span>
                    </div>
                    <div className="mb-2">
                      <span className="font-medium">Status:</span>
                      <span className={`ml-2 px-2 py-1 rounded text-xs ${
                        output.status === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>{output.status}</span>
                    </div>
                    {output.imageUrl && (
                      <div className="mt-3">
                        {output.width && output.height && (
                          <div className="mb-2">
                            <span className="font-medium">Dimensions:</span>
                            <span className="ml-2 text-gray-800">{output.width} x {output.height}</span>
                          </div>
                        )}
                        <img
                          src={output.imageUrl}
                          alt="Generated background image"
                          className="max-w-full h-auto rounded border border-gray-200"
                          style={{ maxHeight: '200px' }}
                        />
                      </div>
                    )}
                  </div>
                )}
                {toolName !== "generateImage" && toolName !== "generateBackgroundImage" && (
                  <pre className="whitespace-pre-wrap text-gray-600 text-xs mt-2">{JSON.stringify(output, null, 2)}</pre>
                )}
              </div>
            </div>
          )}

          {state === "output-error" && (
            <div>
              <div className="font-medium text-red-700 text-sm mb-1">Error:</div>
              <div className="bg-red-50 border border-red-200 rounded-md p-2">
                <div className="text-red-600 text-sm">{errorText}</div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ToolCall;