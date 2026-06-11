import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage } from "@langchain/core/messages";
import { config } from "../config.js";
import { parseJsonFromText } from "../utils.js";
import type { VisionAnalysisResult } from "../models/schemas.js";

const PROMPTS: Record<string, string> = {
  "zh-CN": `你是一个交通事故视觉分析专家。请仔细分析这张图片，判断是否为交通事故场景。

请先输出你的分析推理过程（包括你观察到的关键视觉元素），然后输出以下JSON格式的最终结论。所有描述性文字请使用简体中文：

{
    "is_accident": true,
    "confidence": 0.0,
    "vehicles": [
        {
            "vehicle_type": "轿车",
            "position": "车辆在场景中的位置描述",
            "damage": "损坏情况描述",
            "license_plate": "车牌号"
        }
    ],
    "damage_description": "整体损坏情况概述",
    "scene_description": "事故场景详细描述，包括车辆相对位置、碰撞状态等",
    "road_conditions": "道路环境描述，包括路口类型、信号灯状态、天气、路面状况等"
}`,

  "zh-TW": `你是一個交通事故視覺分析專家。請仔細分析這張圖片，判斷是否為交通事故場景。

請先輸出你的分析推理過程（包括你觀察到的關鍵視覺元素），然後輸出以下JSON格式的最終結論。所有描述性文字請使用繁體中文：

{
    "is_accident": true,
    "confidence": 0.0,
    "vehicles": [
        {
            "vehicle_type": "轎車",
            "position": "車輛在場景中的位置描述",
            "damage": "損壞情況描述",
            "license_plate": "車牌號"
        }
    ],
    "damage_description": "整體損壞情況概述",
    "scene_description": "事故場景詳細描述，包括車輛相對位置、碰撞狀態等",
    "road_conditions": "道路環境描述，包括路口類型、信號燈狀態、天氣、路面狀況等"
}`,

  "en": `You are a traffic accident visual analysis expert. Carefully analyze this image to determine whether it depicts a traffic accident scene.

First, output your analysis reasoning (including key visual elements you observe), then output the final conclusion in the following JSON format. All descriptive text MUST be in English:

{
    "is_accident": true,
    "confidence": 0.0,
    "vehicles": [
        {
            "vehicle_type": "sedan",
            "position": "description of vehicle position in the scene",
            "damage": "description of vehicle damage",
            "license_plate": "license plate number"
        }
    ],
    "damage_description": "overall damage description",
    "scene_description": "detailed description of the accident scene including vehicle positions and collision state",
    "road_conditions": "road environment description including intersection type, traffic signals, weather, and road surface"
}`,
};

function getPrompt(locale?: string): string {
  return PROMPTS[locale ?? "zh-CN"] ?? PROMPTS["zh-CN"];
}

export async function analyzeImage(imageBase64: string, locale?: string): Promise<{
  result: VisionAnalysisResult;
  raw: string;
}> {
  const prompt = getPrompt(locale);
  console.log(`[vision_agent] ========== 视觉分析开始 (locale=${locale ?? "zh-CN"}) ==========`);
  console.log(`[vision_agent] 图片大小: ${imageBase64.length} 字符 (base64)`);

  const llmConfig = {
    model: config.qwenVisionModel,
    baseURL: config.qwenBaseUrl,
    apiKey: config.qwenApiKey ? `${config.qwenApiKey.slice(0, 8)}...${config.qwenApiKey.slice(-4)}` : "(empty)",
  };
  console.log(`[vision_agent] LLM 配置:`, JSON.stringify(llmConfig, null, 2));

  const llm = new ChatOpenAI({
    model: config.qwenVisionModel,
    apiKey: config.qwenApiKey,
    configuration: { baseURL: config.qwenBaseUrl },
    temperature: 0.1,
    timeout: 300_000,
    maxRetries: 2,
  });

  const message = new HumanMessage({
    content: [
      { type: "text", text: prompt },
      {
        type: "image_url",
        image_url: { url: `data:image/jpeg;base64,${imageBase64}` },
      },
    ],
  });

  console.log("[vision_agent] 正在调用 LLM...");
  const startTime = Date.now();

  let rawText: string;
  try {
    const response = await llm.invoke([message]);
    rawText = response.content as string;
    console.log(`[vision_agent] LLM 响应耗时: ${Date.now() - startTime}ms`);
    console.log(`[vision_agent] LLM 原始响应 (前500字符): ${rawText.slice(0, 500)}`);
  } catch (err: any) {
    console.error(`[vision_agent] LLM 调用失败 (${Date.now() - startTime}ms):`, err.message);
    throw err;
  }

  console.log("[vision_agent] 正在解析 JSON...");
  let data: Record<string, any>;
  try {
    data = parseJsonFromText(rawText);
    console.log("[vision_agent] JSON 解析成功:", JSON.stringify(data, null, 2));
  } catch (err: any) {
    console.error("[vision_agent] JSON 解析失败:", err.message);
    throw new Error(`视觉分析 JSON 解析失败: ${err.message}`);
  }

  const result: VisionAnalysisResult = {
    is_accident: data.is_accident ?? false,
    confidence: data.confidence ?? 0,
    vehicles: (data.vehicles ?? []).map((v: any) => ({
      vehicle_type: v.vehicle_type ?? "",
      position: v.position ?? "",
      damage: v.damage ?? "",
      license_plate: v.license_plate ?? "",
    })),
    damage_description: data.damage_description ?? "",
    scene_description: data.scene_description ?? "",
    road_conditions: data.road_conditions ?? "",
  };

  console.log(`[vision_agent] 最终结果: is_accident=${result.is_accident}, confidence=${result.confidence}, vehicles=${result.vehicles.length}`);
  console.log("[vision_agent] ========== 视觉分析结束 ==========");

  return { result, raw: rawText };
}
