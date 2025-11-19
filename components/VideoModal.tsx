import React from 'react';
import { VideoItem } from '../types';
import { X, Download, ImageIcon, AlignLeft } from 'lucide-react';

interface VideoModalProps {
  video: VideoItem | null;
  onClose: () => void;
}

const VideoModal: React.FC<VideoModalProps> = ({ video, onClose }) => {
  if (!video) return null;

  const handleDownload = () => {
    const a = document.createElement('a');
    a.href = video.url;
    a.download = `veo-creation-${video.id}.mp4`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/90 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />

      {/* Modal Content */}
      <div className="relative w-full max-w-5xl bg-gray-900 rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row max-h-[90vh] border border-gray-800 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 bg-black/50 hover:bg-black/70 text-white rounded-full backdrop-blur-sm transition-all"
        >
          <X size={24} />
        </button>

        {/* Left Side: Video Player */}
        <div className="flex-1 bg-black flex items-center justify-center relative min-h-[300px] md:min-h-0">
          <video 
            src={video.url} 
            controls 
            autoPlay 
            className="max-w-full max-h-[85vh] object-contain"
          />
        </div>

        {/* Right Side: Details (Sidebar) */}
        <div className="w-full md:w-96 bg-white flex flex-col border-l border-gray-200">
          <div className="p-8 flex flex-col h-full">
            
            {/* Header */}
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-1">Creation Details</h2>
              <p className="text-sm text-gray-500">Generated with Veo 3.1</p>
            </div>

            {/* Info Sections */}
            <div className="flex-1 overflow-y-auto no-scrollbar space-y-8">
              
              {/* Prompt */}
              <div className="space-y-2">
                <div className="flex items-center text-indigo-600 text-sm font-semibold uppercase tracking-wide">
                  <AlignLeft size={16} className="mr-2" /> Prompt
                </div>
                <p className="text-gray-700 leading-relaxed bg-gray-50 p-4 rounded-xl border border-gray-100">
                  {video.prompt || "No text prompt provided."}
                </p>
              </div>

              {/* Source Image */}
              {video.sourceImage && (
                <div className="space-y-2">
                  <div className="flex items-center text-pink-600 text-sm font-semibold uppercase tracking-wide">
                    <ImageIcon size={16} className="mr-2" /> Source Image
                  </div>
                  <div className="relative group rounded-xl overflow-hidden border border-gray-200">
                    <img 
                      src={video.sourceImage} 
                      alt="Source" 
                      className="w-full h-auto object-cover"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Actions Footer */}
            <div className="mt-8 pt-6 border-t border-gray-100">
              <button 
                onClick={handleDownload}
                className="w-full flex items-center justify-center space-x-2 bg-gray-900 hover:bg-black text-white py-4 rounded-xl font-semibold transition-transform active:scale-95"
              >
                <Download size={20} />
                <span>Download Video</span>
              </button>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoModal;
