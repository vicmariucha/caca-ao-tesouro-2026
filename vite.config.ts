import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

/**
 * Gera também admin/index.html no build. Assim o /admin existe como página de
 * verdade e abre em qualquer hospedagem, mesmo sem o vercel.json.
 */
function adminPage(): Plugin {
  return {
    name: 'admin-page',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const index = bundle['index.html'];
      if (index?.type === 'asset') {
        this.emitFile({ type: 'asset', fileName: 'admin/index.html', source: index.source });
      }
    },
  };
}

// Porta fixa de propósito: o localStorage é separado por porta. Se o Vite
// trocasse de porta sozinho, as edições do /admin "sumiriam".
export default defineConfig({
  plugins: [react(), tailwindcss(), adminPage()],
  server: { port: 5173, strictPort: true },
  preview: { port: 5173, strictPort: true },
});