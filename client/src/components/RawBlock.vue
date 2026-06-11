<script setup lang="ts">
defineProps<{ title: string; text: string }>();
</script>

<template>
  <div class="raw-block">
    <div class="raw-block-header">{{ title }}</div>
    <pre class="raw-block-body">{{ text }}</pre>
  </div>
</template>
