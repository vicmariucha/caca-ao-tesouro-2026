import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Porta fixa de propósito: o localStorage é separado por porta. Se o Vite
// trocasse de porta sozinho, as edições do /admin "sumiriam".
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5173, strictPort: true },
  preview: { port: 5173, strictPort: true },
});
