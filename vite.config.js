import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],

  base: '/proxy/5173/',

  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,

    allowedHosts: [
      '.devcompiler.t4e.in',
      'localhost',
      '127.0.0.1'
    ],

    fs: {
      allow: [
        '/home/coder/project',
        '/home/coder/project-template/node_modules',
        'C:/Users/Kethavath Naveen/kanban-task-management'
      ]
    },

    hmr: {
      protocol: 'wss',
      clientPort: 8443,
      host: 'team-30-tech-titans.devcompiler.t4e.in'
    }
  }
});
