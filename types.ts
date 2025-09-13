
export enum Author {
  USER = 'user',
  BOT = 'bot',
}

export interface GroundingChunk {
  web: {
    uri: string;
    title: string;
  };
}

export interface Message {
  author: Author;
  text: string;
  sources?: GroundingChunk[];
}
