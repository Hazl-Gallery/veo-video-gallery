import React, { useState, useEffect } from 'react';
import { VideoItem, AspectRatio } from './types';
import InputBar from './components/InputBar';
import VideoGrid from './components/VideoGrid';
import VideoModal from './components/VideoModal';
import { generateVeoVideo } from './services/geminiService';
import { getAllVideosFromStorage, saveVideoToStorage } from './utils/storage';
import { Sparkles, Info } from 'lucide-react';

const App: React.FC = () => {
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<VideoItem | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);

  // Load history from storage on mount
  useEffect(() => {
    const loadHistory = async () => {
      try {
        const storedVideos = await getAllVideosFromStorage();
        
        // Hydrate the URLs from the stored blobs
        const hydratedVideos = storedVideos.map(v => {
          // If we have a blob but no URL, create one
          if (v.blob && !v.url) {
            return { ...v, url: URL.createObjectURL(v.blob) };
          }
          return v;
        });

        setVideos(hydratedVideos);
      } catch (e) {
        console.error("Failed to load video history:", e);
      } finally {
        setIsLoadingHistory(false);
      }
    };

    loadHistory();
    
    // Cleanup URLs on unmount to prevent memory leaks
    return () => {
      videos.forEach(v => {
        if (v.url) URL.revokeObjectURL(v.url);
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run once on mount

  const handleGenerate = async (
    prompt: string, 
    aspectRatio: AspectRatio, 
    imageBase64?: string, 
    imageMime?: string,
    sourcePreview?: string
  ) => {
    setIsGenerating(true);
    setError(null);

    // Create a temporary "Loading" video item
    const tempId = Date.now().toString();
    const tempVideo: VideoItem = {
      id: tempId,
      url: '',
      prompt: prompt || 'Image to Video',
      sourceImage: sourcePreview, // This is the data URI of the image
      aspectRatio,
      timestamp: Date.now(),
      isLoading: true
    };

    // Add to start of list
    setVideos(prev => [tempVideo, ...prev]);

    try {
      // Generate returns a Blob now
      const videoBlob = await generateVeoVideo(prompt, aspectRatio, imageBase64, imageMime);
      
      // Create URL for immediate display
      const videoUrl = URL.createObjectURL(videoBlob);

      const completedVideo: VideoItem = { 
        ...tempVideo, 
        url: videoUrl, 
        isLoading: false,
        blob: videoBlob 
      };
      
      // Update state
      setVideos(prev => prev.map(v => {
        if (v.id === tempId) {
          return completedVideo;
        }
        return v;
      }));

      // Persist to storage
      await saveVideoToStorage(completedVideo);

    } catch (err: any) {
      console.error(err);
      setError(err.message || "Something went wrong generating the video.");
      // Remove the failed item
      setVideos(prev => prev.filter(v => v.id !== tempId));
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col pb-20">
      
      {/* Header */}
      <header className="pt-10 pb-6 text-center px-4">
        <div className="inline-flex items-center justify-center space-x-2 mb-2 bg-gradient-to-r from-purple-100 to-pink-100 px-4 py-1.5 rounded-full border border-purple-200">
          <Sparkles size={16} className="text-purple-600" />
          <span className="text-sm font-medium text-purple-800">Powered by Gemini Veo 3.1</span>
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 tracking-tight mb-4">
          Imagine. Prompt. <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">Animate.</span>
        </h1>
        <p className="text-gray-500 max-w-xl mx-auto text-lg">
          Turn your text and images into stunning videos in seconds.
        </p>
      </header>

      {/* Search / Input Section */}
      <div className="sticky top-4 z-40 mb-12">
        <InputBar onGenerate={handleGenerate} isGenerating={isGenerating} />
        {error && (
          <div className="max-w-3xl mx-auto mt-4 px-4">
            <div className="bg-red-50 text-red-700 p-4 rounded-xl border border-red-100 flex items-center shadow-sm">
              <Info className="mr-2 flex-shrink-0" size={18} />
              {error}
            </div>
          </div>
        )}
      </div>

      {/* Gallery Section */}
      <main className="flex-grow w-full">
        {isLoadingHistory ? (
           <div className="flex justify-center items-center py-20">
             <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
           </div>
        ) : (
          <VideoGrid videos={videos} onVideoClick={setSelectedVideo} />
        )}
      </main>

      {/* Modal */}
      <VideoModal video={selectedVideo} onClose={() => setSelectedVideo(null)} />
      
    </div>
  );
};

export default App;