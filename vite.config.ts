import { defineConfig, loadEnv } from "vite";
import type { ViteDevServer } from "vite";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";
import type { IncomingMessage, ServerResponse } from "node:http";

function apiPlugin(apiKey: string, baseURL: string) {
  return {
    name: "api-proxy",
    configureServer(server: ViteDevServer) {
      server.middlewares.use(
        "/api/chat",
        async (req: IncomingMessage, res: ServerResponse) => {
          if (req.method !== "POST") {
            res.statusCode = 405;
            res.end("Method not allowed");
            return;
          }

          if (!apiKey) {
            res.statusCode = 500;
            res.setHeader("Content-Type", "application/json");
            res.end(
              JSON.stringify({ error: "DEEPSEEK_API_KEY not set in .env" }),
            );
            return;
          }

          let body = "";
          req.on("data", (chunk: Buffer) => {
            body += chunk.toString();
          });

          req.on("end", async () => {
            try {
              const { messages, ragContext } = JSON.parse(body);

              const OpenAI = (await import("openai")).default;
              const { SYSTEM_PROMPT } = await import(
                "./src/constants/systemPrompt"
              );

              const openai = new OpenAI({ apiKey, baseURL });

              const systemContent = ragContext
                ? `${SYSTEM_PROMPT}\n\nReference data from the Game Hub:\n${ragContext}`
                : SYSTEM_PROMPT;

              const response = await openai.chat.completions.create({
                model: "deepseek-chat",
                messages: [
                  { role: "system", content: systemContent },
                  ...messages,
                ],
                temperature: 0.7,
                max_tokens: 1024,
              });

              const content = response.choices[0]?.message?.content || "";

              res.setHeader("Content-Type", "application/json");
              res.end(JSON.stringify({ content }));
            } catch (error) {
              const message =
                error instanceof Error ? error.message : "Unknown error";
              res.statusCode = 500;
              res.setHeader("Content-Type", "application/json");
              res.end(JSON.stringify({ error: message }));
            }
          });
        },
      );
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const apiKey = env.DEEPSEEK_API_KEY || "";
  const baseURL = env.DEEPSEEK_BASE_URL || "https://api.deepseek.com/v1";

  return {
    plugins: [react(), tsconfigPaths(), apiPlugin(apiKey, baseURL)],
    resolve: {},
  };
});
