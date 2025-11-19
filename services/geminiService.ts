import { GoogleGenAI } from "@google/genai";
import { AspectRatio } from "../types";

const MODEL_NAME = 'veo-3.1-fast-generate-preview';

export const generateVeoVideo = async (
  prompt: string,
  aspectRatio: AspectRatio,
  imageBase64?: string,
  imageMimeType: string = 'image/png'
): Promise<Blob> => {
  
  // 1. API Key Check & Initialization
  // In the AI Studio environment, we must ensure the key is selected.
  if (window.aistudio) {
    const hasKey = await window.aistudio.hasSelectedApiKey();
    if (!hasKey) {
      await window.aistudio.openSelectKey();
      // As per guidelines, we assume the key selection was successful after openSelectKey()
      // to avoid race conditions where hasSelectedApiKey() might still return false immediately.
    }
  }

  // Create a FRESH instance to pick up the potentially newly selected key from process.env.API_KEY
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  let operation;

  try {
    // 2. Prepare Configuration
    const config: any = {
      numberOfVideos: 1,
      resolution: '720p', // Fast preview default
      aspectRatio: aspectRatio
    };

    // 3. Initiate Generation
    if (imageBase64) {
      // Image + Text to Video
      operation = await ai.models.generateVideos({
        model: MODEL_NAME,
        prompt: prompt,
        image: {
          imageBytes: imageBase64,
          mimeType: imageMimeType,
        },
        config: config
      });
    } else {
      // Text to Video
      operation = await ai.models.generateVideos({
        model: MODEL_NAME,
        prompt: prompt,
        config: config
      });
    }

    // 4. Poll for Completion
    console.log('Veo generation started...', operation);
    
    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000)); // Poll every 5 seconds
      operation = await ai.operations.getVideosOperation({ operation: operation });
      console.log('Polling Veo status...', operation);
    }

    // 5. Extract Result
    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    
    if (!downloadLink) {
      throw new Error("Video generation completed but no URI was returned.");
    }

    // 6. Fetch the actual video bytes
    // We must append the API key manually as per documentation
    const videoResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    if (!videoResponse.ok) {
      throw new Error(`Failed to download generated video: ${videoResponse.statusText}`);
    }

    const videoBlob = await videoResponse.blob();
    return videoBlob;

  } catch (error: any) {
    console.error("Veo generation failed:", error);
    // Check for the specific "Requested entity was not found" error to trigger re-auth flow if needed
    if (error.message && error.message.includes("Requested entity was not found") && window.aistudio) {
       await window.aistudio.openSelectKey();
       throw new Error("API Key invalid or expired. Please try again.");
    }
    throw error;
  }
};