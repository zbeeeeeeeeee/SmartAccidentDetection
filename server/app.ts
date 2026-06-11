import express from "express";
import cors from "cors";
import * as fs from "fs";
import * as path from "path";
import { visionRouter } from "./api/vision_api.js";
import { liabilityRouter } from "./api/liability_api.js";
import { loadTrafficLaws } from "./rag/loader.js";
import { createVectorStore } from "./rag/vector_store.js";
import { config } from "./config.js";

const app = express();

// 中间件
app.use(cors({ origin: "http://localhost:5173" })); // 开发时允许 Vite 跨域
app.use(express.json({ limit: "10mb" }));

// 生产环境托管前端静态文件
const isProduction = process.env.NODE_ENV === "production";
if (isProduction) {
  const clientDist = path.resolve("../client/dist");
  app.use(express.static(clientDist));
}

// API 路由
app.use("/api/vision", visionRouter);
app.use("/api/liability", liabilityRouter);

// 生产环境 SPA fallback
if (isProduction) {
  app.get("/{*path}", (_req, res) => {
    res.sendFile(path.resolve("../client/dist/index.html"));
  });
}

// 启动时初始化 LanceDB（首次运行创建向量库）
async function initVectorStore() {
  const lancedbDir = config.lancedbUri;
  if (!fs.existsSync(lancedbDir)) {
    console.log("Initializing LanceDB vector store...");
    const docs = await loadTrafficLaws();
    await createVectorStore(docs);
    console.log(`Vector store created with ${docs.length} chunks at ${lancedbDir}`);
  } else {
    console.log(`Vector store already exists at ${lancedbDir}, skipping init`);
  }
}

export { app, initVectorStore };
