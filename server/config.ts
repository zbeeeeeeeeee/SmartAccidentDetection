import dotenv from "dotenv";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(__dirname, "..", ".env") });

export const config = {
  qwenApiKey: process.env.QWEN_API_KEY || "",
  qwenBaseUrl: process.env.QWEN_BASE_URL || "https://dashscope.aliyuncs.com/compatible-mode/v1",
  qwenVisionModel: process.env.QWEN_VISION_MODEL || "qwen-vl-plus",

  deepseekApiKey: process.env.DEEPSEEK_API_KEY || "",
  deepseekBaseUrl: process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com/v1",
  deepseekModel: process.env.DEEPSEEK_MODEL || "deepseek-chat",

  embeddingApiKey: process.env.EMBEDDING_API_KEY || "",
  embeddingBaseUrl: process.env.EMBEDDING_BASE_URL || "https://dashscope.aliyuncs.com/compatible-mode/v1",
  embeddingModel: process.env.EMBEDDING_MODEL || "text-embedding-v2",

  lancedbUri: process.env.LANCEDB_URI || "./data/lancedb",

  port: parseInt(process.env.PORT || "8000", 10),
};
