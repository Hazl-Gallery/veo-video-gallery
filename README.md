<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Veo Video Gallery

Generate stunning videos from text and images using Google's Gemini Veo 3.1 model.

View your app in AI Studio: https://ai.studio/apps/drive/1YC-85koCXyu-SardxoupnmjpIRvLEo7I

## Run Locally

**Prerequisites:** Node.js

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key:
   ```bash
   GEMINI_API_KEY=your_api_key_here
   ```

3. Run the app:
   ```bash
   npm run dev
   ```

4. Open http://localhost:3000 in your browser

## Docker Deployment

**Prerequisites:** Docker and Docker Compose

### Quick Start

1. Create a `.env` file from the example:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` and add your Gemini API key:
   ```bash
   GEMINI_API_KEY=your_actual_api_key_here
   ```

3. Build and run with Docker Compose:
   ```bash
   docker-compose up -d
   ```

4. Access the app at http://localhost:3000

5. Stop the container:
   ```bash
   docker-compose down
   ```

### Manual Docker Build

1. Build the image:
   ```bash
   docker build --build-arg GEMINI_API_KEY=your_api_key_here -t veo-video-gallery .
   ```

2. Run the container:
   ```bash
   docker run -d -p 3000:80 --name veo-video-gallery veo-video-gallery
   ```

3. Stop and remove:
   ```bash
   docker stop veo-video-gallery
   docker rm veo-video-gallery
   ```

## Features

- Text-to-Video generation
- Image-to-Video generation
- Multiple aspect ratios (16:9, 9:16, 1:1)
- Video history with IndexedDB storage
- Modern, responsive UI
