import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],

  server: {
    port: 3000,
    allowedHosts: [".westus3.adcproxy.io"],
    proxy: {
      "/api": {
        target: "https://REPLACE_WITH_API_GATEWAY_URL",  // ← hardcode a placeholder, no process.env here
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
    },
  },

  build: {
    outDir: "dist",
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: undefined,
      },
    },
  },
});