<script setup lang="ts">
defineProps<{
  /** 卡片标题，如"交通事故分析" */
  title: string;
  /** 加载中的文字描述，如"Qwen-VL 正在分析图片..." */
  subtitle: string;
  /** header 样式：vision | rag | liability */
  headerType?: "vision" | "rag" | "liability";
  /** 骨架占位行数 */
  lines?: number;
}>();
</script>

<template>
  <div class="card skeleton-card">
    <div class="card-header" :class="headerType ?? 'vision'">
      <span class="card-badge">{{ title }}</span>
    </div>
    <div class="card-body skeleton-body">
      <!-- 骨架占位行 -->
      <div class="skeleton-lines">
        <div
          v-for="i in (lines ?? 4)"
          :key="i"
          class="skeleton-line"
          :style="{ animationDelay: `${(i - 1) * 0.15}s` }"
        ></div>
      </div>
      <!-- 加载动画行 -->
      <div class="skeleton-loading-row">
        <div class="spinner"></div>
        <span>{{ subtitle }}</span>
      </div>
    </div>
  </div>
</template>
