<script setup lang="ts">
import type { TimelineStatus } from "../types";

defineProps<{
  status: TimelineStatus;
  title: string;
  description: string;
}>();
</script>

<template>
  <div class="timeline-step">
    <div class="step-dot" :class="status">
      <span v-if="status === 'pending'" class="dot-spinner"></span>
      <span v-else-if="status === 'done'" class="dot-check">&#10003;</span>
      <span v-else-if="status === 'error'" class="dot-cross">&#10007;</span>
      <span v-else class="dot-info">&#8505;</span>
    </div>
    <div class="step-text">
      <strong>{{ title }}</strong>
      <span>{{ description }}</span>
    </div>
  </div>
</template>
