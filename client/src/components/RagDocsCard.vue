<script setup lang="ts">
import type { LegalDoc } from "../types";
import { useI18n } from "../i18n";

defineProps<{ docs: LegalDoc[] }>();
const { t } = useI18n();
</script>

<template>
  <div class="card rag-card">
    <div class="card-header rag">
      <span class="card-badge">{{ t("rag.title") }}</span>
      <span class="card-count">{{ t("rag.count", { n: docs.length }) }}</span>
    </div>
    <div class="card-body">
      <div class="rag-list">
        <div v-for="(doc, i) in docs" :key="i" class="rag-item">
          <div class="rag-item-head">
            <span class="rag-index">{{ i + 1 }}</span>
            <span class="rag-source">{{ doc.source }}</span>
          </div>
          <p class="rag-content">{{ doc.content }}</p>
        </div>
      </div>
    </div>
  </div>
</template>
