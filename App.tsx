
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GoogleGenAI, Chat } from '@google/genai';
import { Message, Author, GroundingChunk } from './types';
import ChatWindow from './components/ChatWindow';
import ChatInput from './components/ChatInput';
import { BotIcon, ChevronRightIcon } from './components/Icons';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [url, setUrl] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const chatRef = useRef<Chat | null>(null);

  useEffect(() => {
    try {
      if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable not set.");
      }
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      chatRef.current = ai.chats.create({
        model: 'gemini-2.5-flash',
      });
      setMessages([
        {
          author: Author.BOT,
          text: "Hello! I'm a web-aware AI assistant. Provide a URL in the field below and I can answer questions about its content. What would you like to know?",
        },
      ]);
    } catch (e: any) {
      setError(e.message);
      console.error(e);
    }
  }, []);

  const handleSendMessage = useCallback(async (inputText: string) => {
    if (!inputText.trim() || !chatRef.current) return;

    setIsLoading(true);
    setError(null);

    const userMessage: Message = { author: Author.USER, text: inputText };
    setMessages((prev) => [...prev, userMessage]);

    // Add a placeholder for the bot's response
    setMessages((prev) => [...prev, { author: Author.BOT, text: '' }]);
    
    try {
      const prompt = url
        ? `Using the content from the website ${url} as your primary source, please answer the following question: "${inputText}"`
        : inputText;

      const result = await chatRef.current.sendMessageStream({
         message: prompt,
         config: {
           tools: [{ googleSearch: {} }],
         },
      });
      
      let fullResponseText = '';
      let lastMessageWithSources: GroundingChunk[] | undefined;

      for await (const chunk of result) {
        const chunkText = chunk.text;
        fullResponseText += chunkText;
        setMessages((prev) => {
          const newMessages = [...prev];
          newMessages[newMessages.length - 1].text = fullResponseText;
          return newMessages;
        });

        const groundingMetadata = chunk.candidates?.[0]?.groundingMetadata;
        if (groundingMetadata?.groundingChunks && groundingMetadata.groundingChunks.length > 0) {
            lastMessageWithSources = groundingMetadata.groundingChunks as GroundingChunk[];
        }
      }
      
      // After streaming is complete, update the final message with sources if they exist.
      if (lastMessageWithSources) {
         setMessages((prev) => {
            const newMessages = [...prev];
            newMessages[newMessages.length - 1].sources = lastMessageWithSources;
            return newMessages;
         });
      }

    } catch (e: any) {
      const errorMessage = "Sorry, I encountered an error. Please check your API key and try again.";
      setError(errorMessage);
      setMessages((prev) => {
         const newMessages = [...prev];
         newMessages[newMessages.length - 1].text = errorMessage;
         return newMessages;
      });
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  }, [url]);

  return (
    <div className="bg-brand-gray-900 text-brand-gray-100 flex flex-col h-screen font-sans">
      <header className="bg-brand-gray-800/50 backdrop-blur-sm border-b border-brand-gray-700 p-4 shadow-md z-10">
        <div className="max-w-4xl mx-auto flex items-center space-x-4">
            <div className="p-2 bg-sky-500 rounded-lg">
               <BotIcon className="w-6 h-6 text-white"/>
            </div>
            <div>
               <h1 className="text-xl font-bold text-white">AI Website Chatbot</h1>
               <p className="text-sm text-brand-gray-400">Your intelligent web content assistant</p>
            </div>
        </div>
      </header>

      <main className="flex-1 overflow-hidden">
        <div className="h-full max-w-4xl mx-auto flex flex-col">
            <ChatWindow messages={messages} isLoading={isLoading} />
            <div className="p-4 border-t border-brand-gray-700">
                {error && <div className="text-red-400 text-sm mb-2 text-center p-2 bg-red-900/50 rounded-md">{error}</div>}
                <div className="bg-brand-gray-800 rounded-lg p-2 flex items-center space-x-2 mb-3">
                    <label htmlFor="url-input" className="text-brand-gray-400 font-medium text-sm pl-2 flex items-center whitespace-nowrap">
                        Source URL <ChevronRightIcon className="w-4 h-4 text-brand-gray-500 ml-1" />
                    </label>
                    <input
                        id="url-input"
                        type="text"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        placeholder="https://example.com (optional)"
                        className="w-full bg-transparent text-sky-400 placeholder-brand-gray-500 focus:outline-none text-sm"
                        disabled={isLoading}
                    />
                </div>
                <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
            </div>
        </div>
      </main>
    </div>
  );
};

export default App;
