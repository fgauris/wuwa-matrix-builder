import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The repo root is what GitHub Pages serves: its index.html points at an already built bundle.
// Dev and build therefore start from src/index.html, and build writes to dist/.
export default defineConfig(({ isPreview }) => ({
  plugins: [react()],
  base: "/wuwa-matrix-builder/",
  root: isPreview ? "." : "src",
  build: { outDir: isPreview ? "dist" : "../dist", emptyOutDir: true },
}));
