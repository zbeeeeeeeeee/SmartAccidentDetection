<script setup lang="ts">
import type { VisionAnalysisResult } from "../types";
import { useI18n } from "../i18n";

defineProps<{ data: VisionAnalysisResult }>();
const { t } = useI18n();
</script>

<template>
  <div class="card vision-card">
    <div class="card-header" :class="data.is_accident ? 'accident' : 'safe'">
      <span class="card-badge">{{ data.is_accident ? t("vision.accident") : t("vision.noAccident") }}</span>
    </div>
    <div class="card-body">
      <div class="card-section">
        <h4>{{ t("vision.scene") }}</h4>
        <p>{{ data.scene_description }}</p>
      </div>
      <div class="card-section">
        <h4>{{ t("vision.damage") }}</h4>
        <p>{{ data.damage_description }}</p>
      </div>
      <div class="card-section">
        <h4>{{ t("vision.road") }}</h4>
        <p>{{ data.road_conditions }}</p>
      </div>
      <div v-if="data.vehicles?.length" class="card-section">
        <h4>{{ t("vision.vehicles") }}</h4>
        <div class="veh-list">
          <div v-for="(v, i) in data.vehicles" :key="i" class="veh-item">
            <span class="veh-index">{{ i + 1 }}</span>
            <div class="veh-info">
              <strong>{{ v.vehicle_type }}</strong>
              <span>{{ t("vision.position") }}：{{ v.position }}</span>
              <span>{{ t("vision.damageLabel") }}：{{ v.damage }}</span>
            </div>
            <span v-if="v.license_plate && v.license_plate !== '未知'" class="veh-plate">
              {{ v.license_plate }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
