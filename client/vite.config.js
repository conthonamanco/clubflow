import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const proxy = { '/api': 'http://localhost:3001' };
export default defineConfig({ plugins: [react()], base: './', server: { proxy }, preview: { proxy } });
