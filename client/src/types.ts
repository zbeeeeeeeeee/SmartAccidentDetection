export interface Vehicle {
  vehicle_type: string;
  position: string;
  damage: string;
  license_plate: string;
}

export interface VisionAnalysisResult {
  is_accident: boolean;
  confidence: number;
  vehicles: Vehicle[];
  damage_description: string;
  scene_description: string;
  road_conditions: string;
}

export interface LawArticle {
  article: string;
  title: string;
  content: string;
  relevance: string;
}

export interface ResponsibilityResult {
  liable_party: string;
  liability_ratio: string;
  legal_basis: LawArticle[];
  penalty_suggestion: string;
  handling_advice: string;
  full_report: string;
}

export interface LegalDoc {
  source: string;
  content: string;
}

export type TimelineStatus = "pending" | "done" | "error" | "info";

export interface TimelineStep {
  id: string;
  status: TimelineStatus;
  title: string;
  description: string;
  /** 耗时毫秒，完成时填充 */
  elapsedMs?: number;
}
