import { app, initVectorStore } from "./app.js";
import { config } from "./config.js";

async function main() {
  await initVectorStore();

  const port = config.port;
  app.listen(port, () => {
    console.log(`[server] ${process.env.NODE_ENV === "production" ? "Production" : "Development"} mode`);
    console.log(`[server] Running at http://localhost:${port}`);
  });
}

main().catch(console.error);
