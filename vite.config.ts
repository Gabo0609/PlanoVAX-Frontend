import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  server: {
    host: "0.0.0.0",
    allowedHosts: ["trash-reliable-component.ngrok-free.dev"],
  },

  plugins: [
    react(),
    tailwindcss(),

    VitePWA({
      registerType: "autoUpdate",

      includeAssets: [
        "favicon.svg",
        "icons.svg",
        "obra-login2.png",
        "planovax-icon-180.png",
        "planovax-icon-192.png",
        "planovax-icon-512.png",
      ],

      manifest: {
        id: "/",
        name: "PlanoVAX",
        short_name: "PlanoVAX",
        description:
          "Aplicación Offline First para gestión de terreno Last Planner System.",

        start_url: "/",
        scope: "/",

        display: "standalone",
        orientation: "portrait",

        theme_color: "#07152d",
        background_color: "#07152d",

        icons: [
          {
            src: "/planovax-icon-180.png",
            sizes: "180x180",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/planovax-icon-192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/planovax-icon-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any maskable",
          },
        ],
      },

      workbox: {
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
        navigateFallback: "/index.html",
        globPatterns: ["**/*.{js,css,html,ico,png,svg,json}"],
      },

      devOptions: {
        enabled: true,
      },
    }),
  ],
});