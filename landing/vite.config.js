import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    rolldownOptions: {
      input: ['index.html', 'mundos/index.html', 'mundos/lectura/index.html'],
    },
  },
});
