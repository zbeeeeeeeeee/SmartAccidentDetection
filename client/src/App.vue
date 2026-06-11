<script setup lang="ts">
import { useAnalysis } from "./composables/useAnalysis";
import { useI18n } from "./i18n";
import UploadStage from "./components/UploadStage.vue";
import AnalysisStage from "./components/AnalysisStage.vue";

const { stage, timeline, imageBase64, visionResult, liabilityResult, legalDocs, visionLoading, ragLoading, liabilityLoading, analyze, reset } = useAnalysis();
const { t } = useI18n();
</script>

<template>
  <header class="header">
    <div class="header-inner">
      <div class="logo">
        <span>{{ t("app.title") }}</span>
      </div>
    </div>
  </header>
  <main>
    <UploadStage
      v-if="stage === 'upload'"
      @analyze="analyze"
    />
    <AnalysisStage
      v-else
      :timeline="timeline"
      :image-base64="imageBase64"
      :vision-result="visionResult"
      :liability-result="liabilityResult"
      :legal-docs="legalDocs"
      :is-done="stage === 'done'"
      :vision-loading="visionLoading"
      :rag-loading="ragLoading"
      :liability-loading="liabilityLoading"
      @reset="reset"
    />
  </main>
</template>
