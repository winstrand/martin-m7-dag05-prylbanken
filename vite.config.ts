import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";

// Namnet på mappen där vite.config.ts ligger, t.ex. "modulen"
const projektNamn = path.basename(__dirname);

// Vite bygger appen, Vitest kör testerna. Samma fil styr båda.
export default defineConfig({
  plugins: [react()],

  // Relativa sökvägar i den byggda index.html, så att appen fungerar
  // oavsett vilken undermapp (t.ex. /modulen/) den serveras från.
  base: "./",

  build: {
    // tre nivåer upp från projektroten, sedan www/{projekt-katalogens namn}
    outDir: path.resolve(__dirname, "../../www", projektNamn),

    // Krävs eftersom outDir ligger utanför projektroten,
    // annars vägrar Vite tömma mappen vid bygge.
    emptyOutDir: true,

    // Namnet på katalogen för js, css och bilder inuti outDir
    assetsDir: "assets",

    // Gör att även små bilder hamnar som filer i assets/
    // istället för att inlineas som base64 (standard är 4 kB).
    assetsInlineLimit: 0,
    rollupOptions: {
      output: {
        // JS: assets/js/
        entryFileNames: "assets/js/[name]-[hash].js",
        chunkFileNames: "assets/js/[name]-[hash].js",

        // CSS, bilder och övrigt: väljs utifrån filändelse
        assetFileNames: (assetInfo) => {
          const filnamn = assetInfo.names?.[0] ?? assetInfo.name ?? "";
          const ext = path.extname(filnamn).toLowerCase();

          if (ext === ".css") {
            return "assets/css/[name]-[hash][extname]";
          }
          if ([".png", ".jpg", ".jpeg", ".gif", ".svg", ".webp", ".avif", ".ico"].includes(ext)) {
            return "assets/img/[name]-[hash][extname]";
          }
          if ([".woff", ".woff2", ".ttf", ".otf", ".eot"].includes(ext)) {
            return "assets/fonts/[name]-[hash][extname]";
          }
          return "assets/other/[name]-[hash][extname]";
        },
      },
    },
  },

  test: {
    environment: "jsdom", // låtsas-webbläsare så att komponenter kan renderas i test
    setupFiles: "./src/setupTests.ts",
  },
});
