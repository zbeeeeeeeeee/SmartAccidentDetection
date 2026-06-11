import { reactive, ref } from "vue";
import { apiPost } from "./useSSE";
import { useI18n } from "../i18n";
import type {
  TimelineStep,
  VisionAnalysisResult,
  ResponsibilityResult,
  LegalDoc,
} from "../types";

interface VisionResponse {
  result: VisionAnalysisResult;
}

interface LiabilityResponse {
  result: ResponsibilityResult;
  legalDocs: LegalDoc[];
}

export function useAnalysis() {
  const { t, locale } = useI18n();

  const stage = ref<"upload" | "analyzing" | "done">("upload");
  const timeline = reactive<TimelineStep[]>([]);
  const imageBase64 = ref("");
  const visionResult = ref<VisionAnalysisResult | null>(null);
  const liabilityResult = ref<ResponsibilityResult | null>(null);
  const legalDocs = ref<LegalDoc[]>([]);

  // Per-stage loading flags for skeleton placeholders
  const visionLoading = ref(false);
  const ragLoading = ref(false);
  const liabilityLoading = ref(false);

  function addTimelineStep(id: string, status: TimelineStep["status"], title: string, description: string, elapsedMs?: number) {
    const existing = timeline.find(s => s.id === id);
    if (existing) {
      existing.status = status;
      existing.title = title;
      existing.description = description;
      if (elapsedMs !== undefined) existing.elapsedMs = elapsedMs;
    } else {
      timeline.push({ id, status, title, description, elapsedMs });
    }
  }

  function formatElapsed(ms: number): string {
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(1)}s`;
  }

  async function analyze(file: File) {
    stage.value = "analyzing";
    timeline.length = 0;
    visionResult.value = null;
    liabilityResult.value = null;
    legalDocs.value = [];
    visionLoading.value = false;
    ragLoading.value = false;
    liabilityLoading.value = false;

    // 读取图片为 base64 用于预览
    imageBase64.value = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.readAsDataURL(file);
    });

    // 步骤 1：视觉分析
    addTimelineStep("vision", "pending", t("timeline.visionPending"), t("timeline.visionPending"));
    visionLoading.value = true;

    const t0 = Date.now();
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("locale", locale.value);

      const visResp = await apiPost<VisionResponse>("/api/vision/analyze", formData);
      const elapsed = Date.now() - t0;

      visionResult.value = visResp.result;
      visionLoading.value = false;
      addTimelineStep("vision", "done", t("timeline.visionDone"),
        `${t("timeline.elapsed", { t: formatElapsed(elapsed) })}，${t("timeline.visionCars", { n: visResp.result.vehicles.length })}`, elapsed);
    } catch (e: any) {
      visionLoading.value = false;
      addTimelineStep("vision", "error", t("timeline.visionError"), e.message, Date.now() - t0);
      stage.value = "done";
      return;
    }

    // 非事故场景直接结束
    if (!visionResult.value?.is_accident) {
      addTimelineStep("done", "info", t("timeline.noAccident"), "");
      stage.value = "done";
      return;
    }

    // 步骤 2：法规检索 + 责任认定
    addTimelineStep("rag", "pending", t("timeline.ragPending"), t("timeline.ragPending"));
    addTimelineStep("liability", "pending", t("timeline.liabilityPending"), t("timeline.liabilityPending"));
    ragLoading.value = true;
    liabilityLoading.value = true;

    const t1 = Date.now();
    try {
      const liaResp = await apiPost<LiabilityResponse>("/api/liability/assess", { locale: locale.value, ...visionResult.value });
      const elapsed = Date.now() - t1;

      liabilityResult.value = liaResp.result;
      legalDocs.value = liaResp.legalDocs;
      ragLoading.value = false;
      liabilityLoading.value = false;

      addTimelineStep("rag", "done", t("timeline.ragDone"),
        t("timeline.ragFound", { n: liaResp.legalDocs.length }));
      addTimelineStep("liability", "done", t("timeline.liabilityDone"),
        `${t("timeline.totalElapsed", { t: formatElapsed(elapsed) })}，${liaResp.result.liable_party}`, elapsed);
    } catch (e: any) {
      ragLoading.value = false;
      liabilityLoading.value = false;
      addTimelineStep("liability", "error", t("timeline.liabilityError"), e.message, Date.now() - t1);
    }

    stage.value = "done";
  }

  function reset() {
    stage.value = "upload";
    timeline.length = 0;
    imageBase64.value = "";
    visionResult.value = null;
    liabilityResult.value = null;
    legalDocs.value = [];
    visionLoading.value = false;
    ragLoading.value = false;
    liabilityLoading.value = false;
  }

  return {
    stage,
    timeline,
    imageBase64,
    visionResult,
    liabilityResult,
    legalDocs,
    visionLoading,
    ragLoading,
    liabilityLoading,
    analyze,
    reset,
  };
}
