import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { handler as newsHandler } from "./netlify/functions/news.js";

const localNewsApiPlugin = () => ({
  name: "local-netlify-news-api",
  configureServer(server) {
    server.middlewares.use("/api/news", async (req, res) => {
      const url = new URL(req.url || "/", "http://localhost");
      const queryStringParameters = Object.fromEntries(url.searchParams.entries());

      try {
        const result = await newsHandler({
          httpMethod: req.method || "GET",
          queryStringParameters,
        });

        res.statusCode = result.statusCode || 200;
        Object.entries(result.headers || {}).forEach(([key, value]) => {
          res.setHeader(key, value);
        });
        res.end(result.body || "");
      } catch (err) {
        res.statusCode = 500;
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify({ error: err.message || "Internal server error" }));
      }
    });
  },
});

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), localNewsApiPlugin()],
  server: {
    port: 3000,
    open: true,
  },
});
