import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-dom/client',
      'lucide-react',
      'dexie',
      'zustand',
      'recharts',
      'jspdf',
      '@capacitor/core',
      'firebase/app',
      'firebase/auth',
      'firebase/firestore',
      'firebase/app-check',
      '@supabase/supabase-js'
    ]
  },
  server: {
    port: 3000,
    host: '0.0.0.0',
    hmr: false,
    warmup: {
      clientFiles: [
        './src/main.tsx',
        './src/App.tsx',
        './src/components/AIFormulator.tsx',
        './src/db/init.ts'
      ]
    }
  },
  preview: {
    port: 3000
  },
  build: {
    outDir: 'dist',
    sourcemap: false
  }
});
