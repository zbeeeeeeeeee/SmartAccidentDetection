<script setup lang="ts">
import type { ResponsibilityResult } from "../types";
import { useI18n } from "../i18n";
import MdView from "./MdView.vue";

defineProps<{ data: ResponsibilityResult }>();
const { t } = useI18n();
</script>

<template>
  <div class="card liability-card">
    <div class="card-header liability">
      <span class="card-badge">{{ t("liability.title") }}</span>
    </div>
    <div class="card-body">
      <div class="highlights">
        <div class="hl">
          <label>{{ t("liability.liableParty") }}</label>
          <span class="hl-val liable">{{ data.liable_party }}</span>
        </div>
        <div class="hl">
          <label>{{ t("liability.liabilityRatio") }}</label>
          <span class="hl-val ratio">{{ data.liability_ratio }}</span>
        </div>
      </div>

      <div v-if="data.legal_basis?.length" class="card-section">
        <h4>{{ t("liability.legalBasis") }}</h4>
        <div class="law-list">
          <div v-for="(law, i) in data.legal_basis" :key="i" class="law-item">
            <div class="law-head">
              <span class="law-num">{{ law.article }}</span>
              <span class="law-name">{{ law.title }}</span>
            </div>
            <p class="law-body">{{ law.content }}</p>
            <p class="law-why">{{ law.relevance }}</p>
          </div>
        </div>
      </div>

      <div class="card-section">
        <h4>{{ t("liability.penalty") }}</h4>
        <p>{{ data.penalty_suggestion }}</p>
      </div>
      <div class="card-section">
        <h4>{{ t("liability.handling") }}</h4>
        <p>{{ data.handling_advice }}</p>
      </div>
      <div v-if="data.full_report" class="card-section report">
        <h4>{{ t("liability.fullReport") }}</h4>
        <MdView :text="data.full_report" />
      </div>
    </div>
  </div>
</template>
