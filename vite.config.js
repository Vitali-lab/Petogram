import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import { VitePWA } from "vite-plugin-pwa";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: [],
      manifest: {
        name: "Petogram",
        short_name: "Petogram",
        start_url: "/",
        display: "standalone",
        background_color: "#111827",
        theme_color: "#10d981",
        icons: [],
      },
      workbox: {
        globPatterns: ["**/*{js,css,html,ico,png,svg}"],
      },
      srcDir: "src",
      filename: "sw.js",
      strategies: "injectManifest",
    }),
  ],
});
