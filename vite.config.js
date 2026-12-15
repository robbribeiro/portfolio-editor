import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import fs from "node:fs";
import path from "node:path";

/**
 * Serves the existing ./assets directory at /assets in dev and copies
 * non-video assets (images, thumbnails, favicon) to dist/assets on build
 * so we never duplicate or move the user's media folder.
 */
function portfolioAssetsPlugin() {
  const assetsRoot = path.resolve("assets");
  const mime = {
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
    ".svg": "image/svg+xml",
    ".mp4": "video/mp4",
  };

  function copyNonVideo(srcDir, destDir) {
    if (!fs.existsSync(srcDir)) return;
    fs.mkdirSync(destDir, { recursive: true });
    for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
      if (entry.name === "videos") continue;
      const srcPath = path.join(srcDir, entry.name);
      const destPath = path.join(destDir, entry.name);
      if (entry.isDirectory()) {
        copyNonVideo(srcPath, destPath);
      } else {
        fs.copyFileSync(srcPath, destPath);
      }
    }
  }

  return {
    name: "portfolio-assets",
    configureServer(server) {
      server.middlewares.use("/assets", (req, res, next) => {
        const clean = decodeURIComponent((req.url || "/").split("?")[0]);
        const full = path.join(assetsRoot, clean);
        if (!full.startsWith(assetsRoot) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
          return next();
        }
        const ext = path.extname(full).toLowerCase();
        if (mime[ext]) res.setHeader("Content-Type", mime[ext]);
        fs.createReadStream(full).pipe(res);
      });
    },
    closeBundle() {
      copyNonVideo(assetsRoot, path.resolve("dist/assets"));
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), portfolioAssetsPlugin()],
  server: {
    host: "127.0.0.1",
    port: 5173,
  },
});
