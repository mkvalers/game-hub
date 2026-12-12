import { defineConfig, loadEnv } from "vite";
import type { Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";
import chatHandler from "./api/chat";
import type { ChatRequest } from "./src/features/chat/chat-contract";

// Serves POST /api/chat during `npm run dev` by calling the same handler Vercel
// deploys, so dev and production behave identically.
function apiPlugin(): Plugin {
  return {
    name: "api-chat",
    configureServer(server) {
      server.middlewares.use("/api/chat", (req, res) => {
        let raw = "";
        req.on("data", (chunk: Buffer) => {
          raw += chunk.toString();
        });
        req.on("end", async () => {
          const send = (code: number, data: unknown) => {
            res.statusCode = code;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify(data));
          };

          let body: ChatRequest;
          try {
            body = raw ? JSON.parse(raw) : { messages: [] };
          } catch {
            return send(400, { error: "Invalid JSON body" });
          }

          await chatHandler(
            { method: req.method, body },
            { status: (code) => ({ json: (data) => send(code, data) }) },
          );
        });
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  // The handler reads server-only secrets from process.env, as it does on Vercel.
  const env = loadEnv(mode, process.cwd(), "");
  for (const key of ["DEEPSEEK_API_KEY", "DEEPSEEK_BASE_URL"]) {
    if (env[key] && !process.env[key]) process.env[key] = env[key];
  }

  return {
    plugins: [react(), tsconfigPaths(), apiPlugin()],
  };
});
