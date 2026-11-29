import { fileURLToPath, URL } from "node:url"
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import { prerenderPages } from "./scripts/prerender.mjs"

// The dev server has no prerendered HTML while its modules load.
const mobileHomeFirstFrame = {
  name: 'mobile-home-first-frame',
  apply: 'serve',
  transformIndexHtml(html, { path, originalUrl }) {
    if ((originalUrl || path).split('?')[0] !== '/') return html
    return html.replace('<div id="root"></div>', '<div id="root" class="dev-home-root"></div>')
  },
}

export default defineConfig({
  plugins: [react(), tailwindcss(), prerenderPages(), mobileHomeFirstFrame],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
})
