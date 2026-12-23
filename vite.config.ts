import { defineConfig } from 'vite'

// Keep Three.js cacheable across campaign and UI changes.
export default defineConfig({
  build: {
    rolldownOptions: {
      input: { game: "index.html", duel: "dead-zone.html" },
      output: {
        codeSplitting: {
          groups: [
            { name: 'three-core', test: /three\/build\/three\.core\.js/, priority: 2 },
            { name: 'three-renderer', test: /three\/build\/three\.module\.js/, priority: 1 },
            { name: 'three-loaders', test: /three\/examples\// },
          ],
        },
      },
    },
  },
})
