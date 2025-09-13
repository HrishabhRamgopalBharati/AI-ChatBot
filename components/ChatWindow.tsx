
import React, { useRef, useEffect } from 'react';
import { Message } from '../types';
import ChatMessage from './ChatMessage';

interface ChatWindowProps {
  messages: Message[];
  isLoading: boolean;
}

const LoadingIndicator: React.FC = () => (
  <div className="flex items-center justify-start space-x-2 pl-14 my-4">
    <div className="w-2 h-2 bg-sky-400 rounded-full animate-pulse-fast"></div>
    <div className="w-2 h-2 bg-sky-400 rounded-full animate-pulse-fast animation-delay-200"></div>
    <div className="w-2 h-2 bg-sky-400 rounded-full animate-pulse-fast animation-delay-400"></div>
  </div>
);

const ChatWindow: React.FC<ChatWindowProps> = ({ messages, isLoading }) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  return (
    <div className="flex-1 p-4 overflow-y-auto">
      {messages.map((msg, index) => (
        <ChatMessage key={index} message={msg} />
      ))}
      {isLoading && <LoadingIndicator />}
      <div ref={messagesEndRef} />
    </div>
  );
};

export default ChatWindow;
