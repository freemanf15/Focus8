import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const base = mode === "pages" ? "/Focus8/" : "/";
  return {
    base,
    plugins: [
      react(),
      VitePWA({
        registerType: "prompt",
        injectRegister: null,
        includeAssets: ["icons/*.png", "icons/*.svg", "textures/*.png"],
        manifest: {
          id: base,
          name: "Focus 8",
          short_name: "Focus 8",
          description:
            "A little space to think. Name up to eight concerns and choose their urgency.",
          theme_color: "#08090b",
          background_color: "#08090b",
          display: "standalone",
          start_url: base,
          scope: base,
          icons: [
            {
              src: "icons/focus8-192.png",
              sizes: "192x192",
              type: "image/png",
              purpose: "any",
            },
            {
              src: "icons/focus8-512.png",
              sizes: "512x512",
              type: "image/png",
              purpose: "any",
            },
            {
              src: "icons/focus8-maskable-512.png",
              sizes: "512x512",
              type: "image/png",
              purpose: "maskable",
            },
          ],
        },
        workbox: {
          globPatterns: ["**/*.{js,css,html,png,svg,webmanifest}"],
          maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
          navigateFallback: `${base}index.html`,
          cleanupOutdatedCaches: true,
        },
      }),
    ],
  };
});
