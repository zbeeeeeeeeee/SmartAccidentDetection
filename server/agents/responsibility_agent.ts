import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage } from "@langchain/core/messages";
import { Document } from "@langchain/core/documents";
import { config } from "../config.js";
import { parseJsonFromText } from "../utils.js";
import type { VisionAnalysisResult, ResponsibilityResult } from "../models/schemas.js";

const LIABILITY_PROMPTS: Record<string, string> = {
  "zh-CN": `你是一个交通事故责任认定专家。请根据以下信息判断交通事故责任。

## 事故场景
{scene_description}

## 车辆信息
{vehicles_info}

## 损坏情况
{damage_description}

## 道路环境
{road_conditions}

## 相关法律条文
{legal_context}

请先输出你的推理过程（分析事故成因、各方行为是否符合交通法规、确定责任归属的理由），然后输出以下JSON格式的最终结论。所有描述性文字请使用简体中文：

{
    "liable_party": "责任方描述，如'后车全责'",
    "liability_ratio": "责任比例，如'主责80%'",
    "legal_basis": [
        {
            "article": "法条编号如第三十五条",
            "title": "法条标题",
            "content": "法条内容摘要",
            "relevance": "与本事故的关联说明"
        }
    ],
    "penalty_suggestion": "处罚建议",
    "handling_advice": "处理建议",
    "full_report": "完整责任认定报告（使用markdown格式）"
}`,

  "zh-TW": `你是一個交通事故責任認定專家。請根據以下信息判斷交通事故責任。

## 事故場景
{scene_description}

## 車輛信息
{vehicles_info}

## 損壞情況
{damage_description}

## 道路環境
{road_conditions}

## 相關法律條文
{legal_context}

請先輸出你的推理過程（分析事故成因、各方行為是否符合交通法規、確定責任歸屬的理由），然後輸出以下JSON格式的最終結論。所有描述性文字請使用繁體中文：

{
    "liable_party": "責任方描述，如'後車全責'",
    "liability_ratio": "責任比例，如'主責80%'",
    "legal_basis": [
        {
            "article": "法條編號如第三十五條",
            "title": "法條標題",
            "content": "法條內容摘要",
            "relevance": "與本事故的關聯說明"
        }
    ],
    "penalty_suggestion": "處罰建議",
    "handling_advice": "處理建議",
    "full_report": "完整責任認定報告（使用markdown格式）"
}`,

  "en": `You are a traffic accident liability assessment expert. Determine liability based on the following information.

## Accident Scene
{scene_description}

## Vehicle Information
{vehicles_info}

## Damage Description
{damage_description}

## Road Conditions
{road_conditions}

## Relevant Legal Provisions
{legal_context}

First, output your reasoning (analyze accident causes, whether each party's behavior complies with traffic laws, reasons for liability determination), then output the final conclusion in the following JSON format. ALL descriptive text MUST be in English:

{
    "liable_party": "liable party description, e.g. 'Rear vehicle is fully liable'",
    "liability_ratio": "liability ratio, e.g. 'Primary liability 80%'",
    "legal_basis": [
        {
            "article": "law article number, e.g. 'Article 43'",
            "title": "law article title",
            "content": "summary of the law article content",
            "relevance": "explanation of relevance to this accident"
        }
    ],
    "penalty_suggestion": "penalty suggestion",
    "handling_advice": "handling advice",
    "full_report": "complete liability assessment report (use markdown format)"
}`,
};

function getPrompt(locale?: string): string {
  return LIABILITY_PROMPTS[locale ?? "zh-CN"] ?? LIABILITY_PROMPTS["zh-CN"];
}

export async function assessLiability(
  visionResult: VisionAnalysisResult,
  legalDocs: Document[],
  locale?: string
): Promise<{ result: ResponsibilityResult; raw: string }> {
  console.log(`[responsibility_agent] ========== 责任认定开始 (locale=${locale ?? "zh-CN"}) ==========`);
  const llm = new ChatOpenAI({
    model: config.deepseekModel,
    apiKey: config.deepseekApiKey,
    configuration: { baseURL: config.deepseekBaseUrl },
    temperature: 0.2,
    timeout: 300_000,
    maxRetries: 2,
  });

  const vehiclesInfo = visionResult.vehicles
    .map(v => `- ${v.vehicle_type}：位置(${v.position})，损坏(${v.damage})`)
    .join("\n");

  const legalContext = legalDocs
    .map(doc => `【${doc.metadata?.source ?? "法规"}】\n${doc.pageContent}`)
    .join("\n\n");

  const prompt = getPrompt(locale)
    .replace("{scene_description}", visionResult.scene_description)
    .replace("{vehicles_info}", vehiclesInfo)
    .replace("{damage_description}", visionResult.damage_description)
    .replace("{road_conditions}", visionResult.road_conditions)
    .replace("{legal_context}", legalContext);

  const response = await llm.invoke([new HumanMessage(prompt)]);
  const rawText = response.content as string;
  console.log(`[responsibility_agent] LLM 原始响应 (前300字符): ${rawText.slice(0, 300)}`);
  const data = parseJsonFromText(rawText);

  const result: ResponsibilityResult = {
    liable_party: data.liable_party ?? "",
    liability_ratio: data.liability_ratio ?? "",
    legal_basis: (data.legal_basis ?? []).map((a: any) => ({
      article: a.article ?? "",
      title: a.title ?? "",
      content: a.content ?? "",
      relevance: a.relevance ?? "",
    })),
    penalty_suggestion: data.penalty_suggestion ?? "",
    handling_advice: data.handling_advice ?? "",
    full_report: data.full_report ?? "",
  };

  console.log(`[responsibility_agent] 完成: liable_party="${result.liable_party}"`);
  return { result, raw: rawText };
}
