import { useState } from "react";
import { Bot, ChevronDown, ChevronUp } from "lucide-react";

const ThinkingIndicator = () => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="flex justify-start mb-4">
      <div className="flex items-start max-w-2xl">
        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gray-300 mr-3 flex items-center justify-center">
          <Bot className="w-6 h-6 text-gray-600" />
        </div>
        <div className="bg-white border border-gray-200 rounded-lg px-4 py-3 shadow-sm">
          <div className="flex items-center space-x-3">
            <div className="flex space-x-1">
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
            </div>
            <span className="text-sm text-gray-500">Thinking</span>
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-xs text-gray-400 hover:text-gray-600 ml-2 p-1 rounded hover:bg-gray-100 transition-colors"
              aria-label={isExpanded ? "Hide details" : "Show details"}
            >
              {isExpanded ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
          </div>
          {isExpanded && (
            <div className="mt-2 pt-2 border-t border-gray-100 text-xs text-gray-500 animate-in">
              Processing your request and generating response...
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ThinkingIndicator;