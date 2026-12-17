import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  // Project site: https://alexirinklepoodle.github.io/engl182-portfolio/
  base: "/engl182-portfolio/",
  plugins: [react()],
});
