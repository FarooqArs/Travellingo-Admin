import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Travellingo Admin — same stack as the main Travellingo frontend.
// Runs on port 5174 so it can run alongside the main app (5173).
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: true,
    port: 5174,
  },
});
