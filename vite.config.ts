import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { createChatApiPlugin } from './src/server/chatApi.ts';
export default defineConfig({ plugins: [react(), createChatApiPlugin()], server: { host: '0.0.0.0', allowedHosts: true } });
