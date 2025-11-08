"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { FormEvent, useRef, useState, useEffect, useCallback } from "react";
import { env } from "@/keys";
import Message from "./components/chat/Message";
import ThinkingIndicator from "./components/chat/ThinkingIndicator";
import ChatInput from "./components/chat/ChatInput";
import WelcomeScreen from "./components/chat/WelcomeScreen";
import Workspace from "./components/editor/Workspace";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@repo/design-system/components/ui/resizable";

export default function ChatPage() {
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { messages, sendMessage, addToolOutput, status } = useChat({
    transport: new DefaultChatTransport({
      api: `${env.NEXT_PUBLIC_API_URL}/chat`,
    }),
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (input.trim()) {
      sendMessage({ text: input });
      setInput("");
    }
  };

  // Handle adding image from chat to canvas
  const handleAddImageToCanvas = useCallback((imageUrl: string) => {
    // This will be passed to the ImageEditor component
    // The actual implementation is in the ImageEditor component
    console.log("Adding image to canvas:", imageUrl);
  }, []);

  return (
    <div className="h-screen bg-gray-50">
      <ResizablePanelGroup
        direction="horizontal"
        className="h-full"
      >
        {/* Left Side - Chat Interface */}
        <ResizablePanel defaultSize={25} minSize={20}>
          <div className="flex flex-col h-full border-r border-gray-200">
            {/* Header */}
            <div className="bg-white border-b border-gray-200 px-6 py-4">
              <h1 className="text-xl font-semibold text-gray-800">AI Assistant</h1>
              <p className="text-sm text-gray-500">Ask me anything!</p>
            </div>

            {/* Messages Container */}
            <div className="flex-1 overflow-y-auto bg-gray-50">
              <div className="max-w-3xl mx-auto py-8 px-4">
                {messages.length === 0 ? (
                  <WelcomeScreen onSuggestionClick={setInput} />
                ) : (
                  <div className="space-y-6">
                    {messages.map((message: any, index: number) => (
                      <Message key={message.id || index} message={message} />
                    ))}
                    
                    {/* Loading indicator */}
                    {status !== "ready" && <ThinkingIndicator />}
                    
                    <div ref={messagesEndRef} />
                  </div>
                )}
              </div>
            </div>

            {/* Input Area */}
            <ChatInput
              input={input}
              setInput={setInput}
              onSubmit={onSubmit}
              disabled={status !== "ready"}
            />
          </div>
        </ResizablePanel>

        <ResizableHandle withHandle />

        {/* Right Side - Workspace */}
        <ResizablePanel defaultSize={75} minSize={40}>
          <Workspace />
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}