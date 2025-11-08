import {
  FormEvent,
  KeyboardEvent,
  useRef,
  ChangeEvent,
  useEffect,
  useState,
} from "react";
import { Send, X } from "lucide-react";

type ChatInputProps = {
  input: string;
  setInput: (value: string) => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  disabled: boolean;
  placeholder?: string;
};

/**
 * Minimalist, modern chat input with smooth interactions
 */
const ChatInput = ({
  input,
  setInput,
  onSubmit,
  disabled,
  placeholder = "Type a message...",
}: ChatInputProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [isFocused, setIsFocused] = useState(false);
  const [attachedFile, setAttachedFile] = useState<File | null>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      const newHeight = Math.min(textareaRef.current.scrollHeight, 200);
      textareaRef.current.style.height = `${newHeight}px`;
    }
  }, [input]);

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (input.trim() || attachedFile) {
        const form = e.currentTarget.form;
        if (form) {
          form.requestSubmit();
        }
      }
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (input.trim() || attachedFile) {
      onSubmit(e);
      setAttachedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  return (
    <div className="w-full bg-white dark:bg-gray-950">
      <div className="mx-auto max-w-4xl px-6 py-6">
        <form onSubmit={handleSubmit}>

          {/* Main input container */}
          <div
            className={`relative flex items-end gap-2 rounded-3xl border-2 bg-white dark:bg-gray-900 px-4 py-3 transition-all duration-200 ${isFocused
              ? "border-gray-900 dark:border-gray-100 shadow-lg"
              : "border-gray-200 dark:border-gray-800 shadow-sm"
              }`}
          >
            {/* Textarea */}
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              placeholder={placeholder}
              disabled={disabled}
              rows={1}
              className="max-h-[200px] flex-1 resize-none bg-transparent py-2 text-base text-gray-900 placeholder-gray-400 focus:outline-none dark:text-gray-100 dark:placeholder-gray-600"
            />

            {/* Send button */}
            <button
              type="submit"
              disabled={disabled || (!input.trim() && !attachedFile)}
              className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-gray-900 text-white transition-all hover:bg-gray-800 disabled:bg-gray-200 disabled:text-gray-400 dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-gray-200 dark:disabled:bg-gray-800 dark:disabled:text-gray-600"
              aria-label="Send message"
            >
              <Send className="h-5 w-5" />
            </button>
          </div>
        </form>

        {/* Footer text */}
        <p className="mt-3 text-center text-xs text-gray-500 dark:text-gray-500">
          AI can make mistakes. Verify important information.
        </p>
      </div>
    </div>
  );
};

export default ChatInput; 