import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
	envDir: '..',
	plugins: [react()],
	server: {
		port: 5173,
		proxy: { '/api': { target: 'http://127.0.0.1:5000', changeOrigin: true } }
	},
	build: {
		outDir: '../dist',
		emptyOutDir: true,
		rollupOptions: {
			output: {
				manualChunks(id) {
					if (!id.includes('node_modules')) return;
					if (id.includes('recharts') || id.includes('d3-')) return 'charts';
					if (id.includes('framer-motion')) return 'motion';
					if (id.includes('lucide-react')) return 'icons';
					if (id.includes('react-router') || id.includes('@remix-run')) return 'router';
					if (id.includes('/react/') || id.includes('/react-dom/') || id.includes('scheduler')) return 'react-vendor';
				}
			}
		}
	}
});
