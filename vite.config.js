import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";

export default defineConfig({
  base: "/Invoicy/",
  plugins: [react(), viteSingleFile()],
  server: {
    port: 5173,
    open: false,
  },
});