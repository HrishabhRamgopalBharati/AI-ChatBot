
import React from 'react';
import { GroundingChunk } from '../types';
import { LinkIcon } from './Icons';

interface SourcesProps {
  sources: GroundingChunk[];
}

const Sources: React.FC<SourcesProps> = ({ sources }) => {
  if (!sources || sources.length === 0) {
    return null;
  }
  
  // Deduplicate sources based on URI
  const uniqueSources = Array.from(new Map(sources.map(item => [item.web.uri, item])).values());


  return (
    <div className="mt-4 border-t border-brand-gray-700 pt-3">
      <h3 className="text-xs font-semibold text-brand-gray-400 mb-2">Sources:</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {uniqueSources.map((source, index) => (
          <a
            key={index}
            href={source.web.uri}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-start space-x-2 p-2 bg-brand-gray-700/50 hover:bg-brand-gray-700 rounded-md transition-colors text-xs"
          >
            <LinkIcon className="w-3 h-3 text-sky-400 flex-shrink-0 mt-0.5" />
            <span className="text-brand-gray-300 truncate" title={source.web.title}>
              {source.web.title || new URL(source.web.uri).hostname}
            </span>
          </a>
        ))}
      </div>
    </div>
  );
};

export default Sources;
