import { z } from "zod";

export const VehicleSchema = z.object({
  vehicle_type: z.string().default(""),
  position: z.string().default(""),
  damage: z.string().default(""),
  license_plate: z.string().default(""),
});

export const VisionAnalysisResultSchema = z.object({
  is_accident: z.boolean().default(false),
  confidence: z.number().default(0),
  vehicles: z.array(VehicleSchema).default([]),
  damage_description: z.string().default(""),
  scene_description: z.string().default(""),
  road_conditions: z.string().default(""),
});

export const LawArticleSchema = z.object({
  article: z.string().default(""),
  title: z.string().default(""),
  content: z.string().default(""),
  relevance: z.string().default(""),
});

export const ResponsibilityResultSchema = z.object({
  liable_party: z.string().default(""),
  liability_ratio: z.string().default(""),
  legal_basis: z.array(LawArticleSchema).default([]),
  penalty_suggestion: z.string().default(""),
  handling_advice: z.string().default(""),
  full_report: z.string().default(""),
});

// 自动推导 TypeScript 类型
export type Vehicle = z.infer<typeof VehicleSchema>;
export type VisionAnalysisResult = z.infer<typeof VisionAnalysisResultSchema>;
export type LawArticle = z.infer<typeof LawArticleSchema>;
export type ResponsibilityResult = z.infer<typeof ResponsibilityResultSchema>;
