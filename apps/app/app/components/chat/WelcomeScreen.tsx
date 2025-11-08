import { MessageCircle } from "lucide-react";

type WelcomeScreenProps = {
  onSuggestionClick: (suggestion: string) => void;
};

const WelcomeScreen = ({ onSuggestionClick }: WelcomeScreenProps) => {
  return (
    <div className="flex flex-col items-center justify-center h-full py-12">
      <div className="text-center max-w-md">
        <div className="mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
            <MessageCircle className="w-8 h-8 text-white" />
          </div>
        </div>
        <h1 className="text-2xl font-semibold text-gray-800 mb-2">Hello</h1>
        <p className="text-gray-600 mb-8">
          I'm your AI assistant. How can I help you today?
        </p>
      </div>
    </div>
  );
};

export default WelcomeScreen;