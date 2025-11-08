import { UIMessage } from "ai";
import ToolCall from "./ToolCall";
import { User, Bot } from "lucide-react";

type MessageComponentProps = {
  message: UIMessage;
};

const MessageComponent = ({ message }: MessageComponentProps) => {
  const isUser = message.role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"} mb-4`}>
      <div className={`flex items-start max-w-2xl ${isUser ? "flex-row-reverse" : ""}`}>
        {/* Avatar */}
        <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
          isUser ? "bg-blue-600 ml-3" : "bg-gray-300 mr-3"
        }`}>
          {isUser ? (
            <User className="w-6 h-6 text-white" />
          ) : (
            <Bot className="w-6 h-6 text-gray-600" />
          )}
        </div>
        
        {/* Message Content */}
        <div className={`px-5 py-4 rounded-2xl ${
          isUser 
            ? "bg-blue-600 text-white ml-3" 
            : "bg-white border border-gray-200 text-gray-800 mr-3 shadow-sm"
        }`}>
          {message.parts?.map((part: any, partIndex: number) => {
            // Handle any tool type dynamically
            if (part.type && part.type.startsWith('tool-')) {
              const toolName = part.type.replace('tool-', '');
              return (
                <ToolCall
                  key={partIndex}
                  toolName={toolName}
                  state={part.state}
                  input={part.input}
                  output={part.output}
                  errorText={part.errorText}
                  toolCallId={part.toolCallId}
                />
              );
            } else if (part.type === 'text') {
              return (
                <div key={partIndex} className="whitespace-pre-wrap leading-relaxed">
                  {part.text}
                </div>
              );
            }
            // Skip unknown part types without displaying them
            return null;
          })}
        </div>
      </div>
    </div>
  );
};

export default MessageComponent;