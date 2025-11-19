export enum AspectRatio {
  LANDSCAPE = '16:9',
  PORTRAIT = '9:16'
}

export interface VideoItem {
  id: string;
  url: string;
  prompt: string;
  sourceImage?: string; // Data URL of the uploaded image
  aspectRatio: AspectRatio;
  timestamp: number;
  isLoading?: boolean;
  blob?: Blob; // The raw video data for persistence
}

export interface GeneratedVideoResponse {
  videoUrl: string;
}

// Augment window for the AI Studio specific API Key picker
declare global {
  interface Window {
    // The environment already declares 'aistudio' with type 'AIStudio'.
    // We remove the conflicting declaration to fix the typescript error.
  }
}