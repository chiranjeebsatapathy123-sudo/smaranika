import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const VIRTUAL_PHOTO_ID = 'virtual:photo-manifest';
const RESOLVED_VIRTUAL_PHOTO_ID = `\0${VIRTUAL_PHOTO_ID}`;
const VIRTUAL_AUDIO_ID = 'virtual:audio-manifest';
const RESOLVED_VIRTUAL_AUDIO_ID = `\0${VIRTUAL_AUDIO_ID}`;

function findPhotoFile(imagesDir, baseName) {
  const extensions = ['.webp', '.jpg', '.jpeg', '.png', '.avif'];
  for (const ext of extensions) {
    const candidate = `${baseName}${ext}`;
    if (fs.existsSync(path.join(imagesDir, candidate))) {
      return `/images/${candidate}`;
    }
  }
  return null;
}

function findAudioFile(audioDir) {
  if (!fs.existsSync(audioDir)) return null;
  const audioExtensions = new Set(['.mp3', '.wav', '.ogg', '.m4a', '.aac']);
  const files = fs.readdirSync(audioDir).sort();
  for (const file of files) {
    if (audioExtensions.has(path.extname(file).toLowerCase())) {
      return `/audio/${file}`;
    }
  }
  return null;
}

function mediaManifestPlugin() {
  return {
    name: 'media-manifest-plugin',
    resolveId(id) {
      if (id === VIRTUAL_PHOTO_ID) return RESOLVED_VIRTUAL_PHOTO_ID;
      if (id === VIRTUAL_AUDIO_ID) return RESOLVED_VIRTUAL_AUDIO_ID;
      return null;
    },
    load(id) {
      if (id === RESOLVED_VIRTUAL_PHOTO_ID) {
        const imagesDir = path.resolve(process.cwd(), 'public', 'images');
        const manifest = {
          eye: findPhotoFile(imagesDir, 'birthday-eye'),
          photo1: findPhotoFile(imagesDir, 'birthday-photo-1'),
          photo2: findPhotoFile(imagesDir, 'birthday-photo-2'),
          photo3: findPhotoFile(imagesDir, 'birthday-photo-3'),
          photo4: findPhotoFile(imagesDir, 'birthday-photo-4'),
          photo5: findPhotoFile(imagesDir, 'birthday-photo-5'),
        };
        return `export default ${JSON.stringify(manifest)};`;
      }
      if (id === RESOLVED_VIRTUAL_AUDIO_ID) {
        const audioDir = path.resolve(process.cwd(), 'public', 'audio');
        const track = findAudioFile(audioDir);
        return `export default ${JSON.stringify({ track })};`;
      }
      return null;
    },
    configureServer(server) {
      const imagesDir = path.resolve(process.cwd(), 'public', 'images');
      const audioDir = path.resolve(process.cwd(), 'public', 'audio');
      if (fs.existsSync(imagesDir)) server.watcher.add(imagesDir);
      if (fs.existsSync(audioDir)) server.watcher.add(audioDir);

      const reloadIfMedia = (filePath) => {
        const inImages = filePath.includes(`${path.sep}public${path.sep}images`);
        const inAudio = filePath.includes(`${path.sep}public${path.sep}audio`);
        if (inImages || inAudio) {
          const targetId = inImages ? RESOLVED_VIRTUAL_PHOTO_ID : RESOLVED_VIRTUAL_AUDIO_ID;
          const mod = server.moduleGraph.getModuleById(targetId);
          if (mod) server.moduleGraph.invalidateModule(mod);
          server.ws.send({ type: 'full-reload' });
        }
      };
      server.watcher.on('add', reloadIfMedia);
      server.watcher.on('unlink', reloadIfMedia);
      server.watcher.on('change', reloadIfMedia);
    },
    closeBundle() {
      const distImages = path.resolve(process.cwd(), 'dist', 'images');
      if (fs.existsSync(distImages)) {
        fs.rmSync(distImages, { recursive: true, force: true });
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), mediaManifestPlugin()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
          motion: ['framer-motion', 'canvas-confetti'],
        },
      },
    },
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
    watch: {
      ignored: ['**/*.jpeg', '**/node_modules/**', '**/.git/**', '**/server/data/**'],
      usePolling: true,
      interval: 1000,
    },
  },
});
