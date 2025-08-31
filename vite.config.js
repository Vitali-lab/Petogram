import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import { VitePWA } from "vite-plugin-pwa";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.ico"],
      manifest: {
        name: "PetClub - Социальная платформа для владельцев домашних животных",
        short_name: "PetClub", 
        description: "Объединяйтесь с другими владельцами питомцев, ведите дневник здоровья, планируйте прогулки и общайтесь на форуме",
        start_url: "/",
        display: "standalone",
        background_color: "#ffffff",
        theme_color: "#667eea",
        icons: [
          {
            src: "/petclub-logo.svg",
            sizes: "any",
            type: "image/svg+xml"
          },
          {
            src: "/petclub-icon-192.svg",
            sizes: "192x192",
            type: "image/svg+xml"
          },
          {
            src: "/petclub-icon-512.svg",
            sizes: "512x512",
            type: "image/svg+xml"
          }
        ]
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,woff,woff2}"],
      },
      srcDir: "src",
      filename: "sw.js",
      strategies: "injectManifest",
    }),
  ],
  base: "/",
});
