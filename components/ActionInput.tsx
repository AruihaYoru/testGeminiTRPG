import React, { useState } from 'react';
import { PaperAirplaneIcon, LightBulbIcon } from './icons/StatIcons';

interface ActionInputProps {
  onSubmit: (action: string) => void;
  isLoading: boolean;
  onGenerateSuggestions: () => void;
  isSuggesting: boolean;
  suggestions: string[];
}

const ActionInput: React.FC<ActionInputProps> = ({ onSubmit, isLoading, onGenerateSuggestions, isSuggesting, suggestions }) => {
  const [action, setAction] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (action.trim() && !isLoading) {
      onSubmit(action);
      setAction('');
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    setAction(suggestion);
  };

  return (
    <div className="p-2 border-t border-gray-700 bg-gray-800">
      {suggestions.length > 0 && (
        <div className="flex flex-wrap gap-2 p-2">
          {suggestions.map((s, i) => (
            <button
              key={i}
              onClick={() => handleSuggestionClick(s)}
              className="bg-gray-700 hover:bg-gray-600 text-gray-300 text-sm py-1 px-3 rounded-full transition-colors"
            >
              {s}
            </button>
          ))}
        </div>
      )}
      <form onSubmit={handleSubmit} className="flex items-center space-x-2 bg-gray-900 border border-gray-600 rounded-lg p-1">
        <button
          type="button"
          onClick={onGenerateSuggestions}
          disabled={isLoading || isSuggesting}
          className="text-gray-400 rounded-md p-2 hover:bg-gray-700 hover:text-yellow-300 disabled:text-gray-600 disabled:cursor-not-allowed transition-colors"
          aria-label="アクション候補を生成"
        >
          {isSuggesting ? (
            <div className="w-6 h-6 border-2 border-dashed rounded-full animate-spin border-yellow-400"></div>
          ) : (
            <LightBulbIcon />
          )}
        </button>
        <input
          type="text"
          value={action}
          onChange={(e) => setAction(e.target.value)}
          placeholder={isLoading ? "ナラティブを待っています..." : "どうしますか？"}
          className="flex-1 bg-transparent p-2 text-gray-200 focus:outline-none placeholder-gray-500"
          disabled={isLoading}
        />
        <button
          type="submit"
          disabled={isLoading || !action.trim()}
          className="bg-indigo-600 text-white rounded-md p-2 hover:bg-indigo-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition duration-150 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500"
          aria-label="アクションを送信"
        >
          {isLoading ? (
            <div className="w-6 h-6 border-2 border-dashed rounded-full animate-spin border-white"></div>
          ) : (
            <PaperAirplaneIcon />
          )}
        </button>
      </form>
    </div>
  );
};

export default ActionInput;