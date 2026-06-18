import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";

// Dev server for iterating, plus a single-file build target so the whole
// prototype can be exported as one self-contained, downloadable .html file.
export default defineConfig({
  plugins: [react(), viteSingleFile()],
  server: {
    port: 5173,
    open: false,
  },
});
