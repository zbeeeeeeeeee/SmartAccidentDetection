import { Router } from "express";
import { loadVectorStore } from "../rag/vector_store.js";
import { assessLiability } from "../agents/responsibility_agent.js";

export const liabilityRouter = Router();

liabilityRouter.post("/assess", async (req, res) => {
  console.log("[liability_api] ========== 收到责任认定请求 ==========");

  try {
    const { locale, ...visionResult } = req.body;
    console.log(`[liability_api] 收到视觉结果, locale=${locale ?? "zh-CN"}, 开始检索...`);

    // 检索相关法规
    const vectorStore = await loadVectorStore();
    const retriever = vectorStore.asRetriever({ k: 5 });
    const query = `${visionResult.scene_description} ${visionResult.damage_description}`;
    const legalDocs = await retriever.invoke(query);
    console.log(`[liability_api] 检索到 ${legalDocs.length} 条法规`);

    // 将检索到的法规转为结构化数组供前端展示
    const legalDocsList = legalDocs.map(doc => ({
      source: doc.metadata?.source ?? "法规",
      content: doc.pageContent,
    }));

    console.log("[liability_api] 调用 assessLiability...");
    const { result, raw } = await assessLiability(visionResult, legalDocs, locale);
    console.log(`[liability_api] 完成: liable_party="${result.liable_party}"`);

    res.json({ result, legalDocs: legalDocsList });
  } catch (e: any) {
    console.error("[liability_api] 错误:", e.message);
    res.status(500).json({ error: e.message ?? String(e) });
  }

  console.log("[liability_api] ========== 请求处理完毕 ==========");
});
