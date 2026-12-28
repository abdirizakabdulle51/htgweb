import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { articlePath, articlePreviewHtml } from "./scripts/article-share-preview.mjs";

export default defineConfig({
  plugins: [
    react(),
    {
      name: "article-share-preview",
      enforce: "post",
      generateBundle(_, bundle) {
        const html = bundle["index.html"].source;
        this.emitFile({ type: "asset", fileName: "blog/index.html", source: html });
        this.emitFile({
          type: "asset",
          fileName: `${articlePath}/index.html`,
          source: articlePreviewHtml(html)
        });
      }
    }
  ],
  server: {
    port: 5180,
    strictPort: true
  }
});
