<script setup lang="ts">
import TimelineStep from "./TimelineStep.vue";
import VisionCard from "./VisionCard.vue";
import LiabilityCard from "./LiabilityCard.vue";
import RagDocsCard from "./RagDocsCard.vue";
import SkeletonCard from "./SkeletonCard.vue";
import { useI18n } from "../i18n";
import type { TimelineStep as TimelineStepType, VisionAnalysisResult, ResponsibilityResult, LegalDoc } from "../types";

defineProps<{
  timeline: TimelineStepType[];
  imageBase64: string;
  visionResult: VisionAnalysisResult | null;
  liabilityResult: ResponsibilityResult | null;
  legalDocs: LegalDoc[];
  isDone: boolean;
  visionLoading: boolean;
  ragLoading: boolean;
  liabilityLoading: boolean;
}>();

const emit = defineEmits<{ reset: [] }>();
const { t } = useI18n();
</script>

<template>
  <section class="stage analysis-stage">
    <div class="analysis-layout">
      <div class="analysis-sidebar">
        <div class="image-card">
          <img :src="imageBase64" alt="事故图片" />
        </div>
        <div class="timeline">
          <TimelineStep
            v-for="step in timeline"
            :key="step.id"
            :status="step.status"
            :title="step.title"
            :description="step.description"
          />
        </div>
      </div>
      <div class="analysis-main">
        <!-- 初始状态：尚未开始任何分析 -->
        <div v-if="!visionLoading && !visionResult && !liabilityLoading && !liabilityResult" class="no-result-card">
          <div class="spinner"></div>
          <p>{{ t("timeline.analyzing") }}</p>
        </div>

        <!-- 视觉分析：加载中占位 / 完成结果 -->
        <SkeletonCard
          v-if="visionLoading"
          :title="t('skeleton.visionTitle')"
          :subtitle="t('timeline.visionPending')"
          header-type="vision"
          :lines="5"
        />
        <VisionCard v-if="visionResult" :data="visionResult" />

        <!-- 法规检索：加载中占位 / 完成结果 -->
        <SkeletonCard
          v-if="ragLoading"
          :title="t('skeleton.ragTitle')"
          :subtitle="t('timeline.ragPending')"
          header-type="rag"
          :lines="3"
        />
        <RagDocsCard v-if="!ragLoading && legalDocs.length" :docs="legalDocs" />

        <!-- 责任认定：加载中占位 / 完成结果 -->
        <SkeletonCard
          v-if="liabilityLoading"
          :title="t('skeleton.liabilityTitle')"
          :subtitle="t('timeline.liabilityPending')"
          header-type="liability"
          :lines="6"
        />
        <LiabilityCard v-if="liabilityResult" :data="liabilityResult" />
      </div>
    </div>
    <div v-if="isDone" class="analysis-footer">
      <button class="btn btn-outline" @click="emit('reset')">
        {{ t("timeline.newAnalysis") }}
      </button>
    </div>
  </section>
</template>
