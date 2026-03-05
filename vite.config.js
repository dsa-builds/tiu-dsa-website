import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // If you deploy to a subdirectory (e.g. GitHub Pages with repo name),
  // set base to "/<your-repo-name>/" — otherwise leave as "/"
  base: "/",
});
