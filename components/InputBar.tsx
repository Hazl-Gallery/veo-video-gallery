import React, { useState, useRef } from 'react';
import { Search, Image as ImageIcon, Loader2, X, Settings2 } from 'lucide-react';
import { AspectRatio } from '../types';
import { fileToBase64, fileToDataUri } from '../utils/fileHelper';

interface InputBarProps {
  onGenerate: (prompt: string, aspectRatio: AspectRatio, imageBase64?: string, imageMime?: string, sourcePreview?: string) => void;
  isGenerating: boolean;
}

const InputBar: React.FC<InputBarProps> = ({ onGenerate, isGenerating }) => {
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(AspectRatio.LANDSCAPE);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      const uri = await fileToDataUri(file);
      setPreviewUrl(uri);
    }
  };

  const clearImage = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() && !selectedFile) return;
    
    let base64Image = undefined;
    let mimeType = undefined;

    if (selectedFile) {
      base64Image = await fileToBase64(selectedFile);
      mimeType = selectedFile.type;
    }

    onGenerate(prompt, aspectRatio, base64Image, mimeType, previewUrl || undefined);
    // Don't clear prompt immediately so user can see what they sent
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-4 relative z-20">
      <form onSubmit={handleSubmit} className="relative group">
        {/* Main Input Container */}
        <div className={`
          flex flex-col bg-white border transition-all duration-300 ease-in-out
          ${isGenerating ? 'border-blue-300 shadow-[0_0_0_4px_rgba(59,130,246,0.1)]' : 'border-gray-200 hover:shadow-lg hover:border-gray-300 shadow-sm'}
          rounded-[2rem] overflow-hidden
        `}>
          
          {/* Image Preview Area (if image selected) */}
          {previewUrl && (
            <div className="px-6 pt-4 pb-2 flex items-start">
              <div className="relative inline-block">
                <img 
                  src={previewUrl} 
                  alt="Context" 
                  className="h-24 rounded-xl border border-gray-200 object-cover shadow-sm"
                />
                <button
                  type="button"
                  onClick={clearImage}
                  className="absolute -top-2 -right-2 bg-gray-800 text-white rounded-full p-1 hover:bg-black transition-colors"
                >
                  <X size={12} />
                </button>
              </div>
            </div>
          )}

          {/* Text Input Area */}
          <div className="flex items-center min-h-[3.5rem] px-5">
            <div className="text-gray-400 mr-3">
              <Search size={20} />
            </div>
            
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe the video you want to create..."
              className="flex-grow py-3 text-lg text-gray-700 placeholder-gray-400 outline-none bg-transparent"
              disabled={isGenerating}
            />

            <div className="flex items-center space-x-2 pl-2">
              {/* Image Upload Trigger */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors tooltip-trigger relative"
                title="Upload image"
                disabled={isGenerating}
              >
                <ImageIcon size={20} />
                <input 
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileSelect}
                />
              </button>

              {/* Settings Toggle */}
              <button
                type="button"
                onClick={() => setShowSettings(!showSettings)}
                className={`p-2 rounded-full transition-colors ${showSettings ? 'bg-blue-50 text-blue-600' : 'text-gray-500 hover:bg-gray-100'}`}
                title="Settings"
              >
                <Settings2 size={20} />
              </button>
            </div>
          </div>

          {/* Settings / Controls Drawer */}
          {showSettings && (
             <div className="px-6 pb-4 pt-2 border-t border-gray-100 flex items-center justify-between animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="flex items-center space-x-4">
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Aspect Ratio</span>
                  <div className="flex bg-gray-100 rounded-lg p-1">
                    <button
                      type="button"
                      onClick={() => setAspectRatio(AspectRatio.LANDSCAPE)}
                      className={`px-3 py-1 text-sm rounded-md transition-all ${aspectRatio === AspectRatio.LANDSCAPE ? 'bg-white text-gray-900 shadow-sm font-medium' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                      16:9 Landscape
                    </button>
                    <button
                      type="button"
                      onClick={() => setAspectRatio(AspectRatio.PORTRAIT)}
                      className={`px-3 py-1 text-sm rounded-md transition-all ${aspectRatio === AspectRatio.PORTRAIT ? 'bg-white text-gray-900 shadow-sm font-medium' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                      9:16 Portrait
                    </button>
                  </div>
                </div>
             </div>
          )}
        </div>

        {/* Generate Button (Floating or Inline? Let's do a nice pill below or right if there's space. Actually Google puts it below often, but hitting enter works too. Let's add a button below for clarity on mobile) */}
        <div className="flex justify-center mt-6">
          <button
            type="submit"
            disabled={isGenerating || (!prompt && !selectedFile)}
            className={`
              flex items-center space-x-2 px-8 py-3 rounded-full font-medium text-white shadow-md transition-all
              ${isGenerating ? 'bg-gray-400 cursor-not-allowed' : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:shadow-lg hover:scale-105 active:scale-95'}
            `}
          >
            {isGenerating ? (
              <>
                <Loader2 className="animate-spin" size={18} />
                <span>Generating Video...</span>
              </>
            ) : (
              <span>Generate</span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default InputBar;
