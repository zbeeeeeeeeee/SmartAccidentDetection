import { Router } from "express";
import multer from "multer";
import { analyzeImage } from "../agents/vision_agent.js";

export const visionRouter = Router();
const upload = multer({ storage: multer.memoryStorage() });

visionRouter.post("/analyze", upload.single("file"), async (req, res) => {
  console.log("[vision_api] ========== 收到视觉分析请求 ==========");

  try {
    const file = req.file;
    if (!file) {
      console.error("[vision_api] 未收到文件");
      return res.status(400).json({ error: "未上传文件" });
    }

    const locale = (req.body.locale as string) || "zh-CN";
    console.log(`[vision_api] 收到文件: name="${file.originalname}", size=${file.size} bytes, locale=${locale}`);
    const imageBase64 = file.buffer.toString("base64");

    console.log("[vision_api] 调用 analyzeImage...");
    const { result, raw } = await analyzeImage(imageBase64, locale);
    console.log(`[vision_api] 完成: is_accident=${result.is_accident}, confidence=${result.confidence}`);

    res.json({ result, raw });
  } catch (e: any) {
    console.error("[vision_api] 错误:", e.message);
    res.status(500).json({ error: e.message ?? String(e) });
  }

  console.log("[vision_api] ========== 请求处理完毕 ==========");
});
