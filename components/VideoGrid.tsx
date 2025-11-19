import React from 'react';
import { VideoItem, AspectRatio } from '../types';
import { Play, Film } from 'lucide-react';

interface VideoGridProps {
  videos: VideoItem[];
  onVideoClick: (video: VideoItem) => void;
}

const VideoGrid: React.FC<VideoGridProps> = ({ videos, onVideoClick }) => {
  
  if (videos.length === 0) {
    return (
      <div className="text-center py-20 text-gray-400">
        <Film size={48} className="mx-auto mb-4 opacity-20" />
        <p className="text-lg">No videos yet. Start creating with Veo above!</p>
      </div>
    );
  }

  return (
    <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6 p-4 max-w-7xl mx-auto">
      {videos.map((video) => (
        <div 
          key={video.id}
          className="break-inside-avoid relative group cursor-pointer rounded-2xl overflow-hidden bg-gray-900 shadow-md hover:shadow-xl transition-all duration-300 ease-out transform hover:-translate-y-1"
          onClick={() => onVideoClick(video)}
        >
          {/* Thumbnail / Video Preview */}
          {/* Since we have the video URL, we can show a video element on mute/loop or a thumbnail. 
              Ideally we'd generate a poster, but for this demo we use the video itself. */}
          <div className={`relative w-full ${video.aspectRatio === AspectRatio.PORTRAIT ? 'aspect-[9/16]' : 'aspect-video'} bg-black`}>
             {video.isLoading ? (
               <div className="absolute inset-0 flex flex-col items-center justify-center text-white/70 bg-gray-800 animate-pulse">
                  <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-3"></div>
                  <span className="text-sm font-medium">Creating masterpiece...</span>
               </div>
             ) : (
               <video 
                 src={video.url}
                 className="w-full h-full object-cover"
                 muted
                 loop
                 playsInline
                 onMouseOver={e => e.currentTarget.play()}
                 onMouseOut={e => {
                   e.currentTarget.pause();
                   e.currentTarget.currentTime = 0;
                 }}
               />
             )}
             
             {/* Overlay Gradient */}
             {!video.isLoading && (
               <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                  <h3 className="text-white font-medium line-clamp-2 text-sm mb-2">{video.prompt}</h3>
                  <div className="flex items-center text-xs text-gray-300">
                    <Play size={12} className="mr-1 fill-current" />
                    Click to watch
                  </div>
               </div>
             )}

             {/* Source Image Badge */}
             {video.sourceImage && (
               <div className="absolute top-3 right-3 bg-black/50 backdrop-blur-sm rounded-md p-1 border border-white/10">
                 <img src={video.sourceImage} alt="Source" className="w-6 h-6 rounded object-cover" />
               </div>
             )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default VideoGrid;
