
import React from 'react';
import { Message, Author } from '../types';
import { BotIcon, UserIcon } from './Icons';
import Sources from './Sources';

interface ChatMessageProps {
  message: Message;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isBot = message.author === Author.BOT;

  const wrapperClasses = isBot ? 'justify-start' : 'justify-end';
  const messageClasses = isBot
    ? 'bg-brand-gray-800 text-brand-gray-200'
    : 'bg-sky-600 text-white';
  const IconComponent = isBot ? BotIcon : UserIcon;
  const iconWrapperClasses = isBot ? 'bg-brand-gray-700' : 'bg-sky-500';

  const formatText = (text: string) => {
     const formattedText = text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>');
    
    return formattedText.split('\n').map((line, index) => (
      <p key={index} dangerouslySetInnerHTML={{ __html: line || '&nbsp;' }} />
    ));
  };


  return (
    <div className={`flex items-start space-x-4 my-4 ${wrapperClasses}`}>
        {isBot && (
            <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${iconWrapperClasses}`}>
                <IconComponent className="w-5 h-5 text-white" />
            </div>
        )}
      <div className={`max-w-2xl px-4 py-3 rounded-lg shadow-sm ${messageClasses}`}>
         <div className="prose prose-invert prose-sm text-white">
            {formatText(message.text)}
         </div>
         {message.sources && message.sources.length > 0 && (
             <Sources sources={message.sources} />
         )}
      </div>
       {!isBot && (
            <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${iconWrapperClasses}`}>
                <IconComponent className="w-5 h-5 text-white" />
            </div>
        )}
    </div>
  );
};

export default ChatMessage;
