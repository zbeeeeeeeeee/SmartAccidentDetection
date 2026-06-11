<script setup lang="ts">
import { ref } from "vue";
import { useI18n } from "../i18n";
import type { Locale } from "../i18n";

const { t, locale, setLocale, locales, localeLabels } = useI18n();

const emit = defineEmits<{ analyze: [file: File] }>();

const fileInput = ref<HTMLInputElement>();
const previewUrl = ref("");
const selectedFile = ref<File | null>(null);
const isDragOver = ref(false);

function onFileChange(e: Event) {
  const input = e.target as HTMLInputElement;
  if (input.files?.length) {
    handleFile(input.files[0]);
  }
}

function handleFile(file: File) {
  selectedFile.value = file;
  const reader = new FileReader();
  reader.onload = () => { previewUrl.value = reader.result as string; };
  reader.readAsDataURL(file);
}

function onDrop(e: DragEvent) {
  e.preventDefault();
  isDragOver.value = false;
  if (e.dataTransfer?.files.length) {
    handleFile(e.dataTransfer.files[0]);
  }
}

function onReset() {
  selectedFile.value = null;
  previewUrl.value = "";
  if (fileInput.value) fileInput.value.value = "";
}

function onSubmit() {
  if (selectedFile.value) emit("analyze", selectedFile.value);
}
</script>

<template>
  <section class="stage upload-stage">
    <div class="upload-card">
      <h2>{{ t("upload.title") }}</h2>
      <p>{{ t("upload.desc") }}</p>

      <div class="lang-row">
        <span class="lang-label">Language / 语言</span>
        <div class="lang-switcher">
          <button
            v-for="l in locales"
            :key="l"
            class="lang-btn"
            :class="{ active: locale === l }"
            @click="setLocale(l as Locale)"
          >
            {{ localeLabels[l as Locale] }}
          </button>
        </div>
      </div>

      <form @submit.prevent="onSubmit" enctype="multipart/form-data">
        <div
          class="dropzone"
          :class="{ drag: isDragOver }"
          @click="fileInput?.click()"
          @dragover.prevent="isDragOver = true"
          @dragleave="isDragOver = false"
          @drop="onDrop"
        >
          <input
            ref="fileInput"
            type="file"
            accept="image/*"
            hidden
            @change="onFileChange"
          />
          <div v-if="!previewUrl" class="dropzone-inner">
            <span class="dropzone-text">{{ t("upload.dropzone") }} <b>{{ t("upload.clickUpload") }}</b></span>
            <span class="dropzone-hint">{{ t("upload.maxSize") }}</span>
          </div>
          <img v-else :src="previewUrl" class="preview-img" alt="预览" />
        </div>

        <div class="upload-actions">
          <button type="submit" class="btn btn-primary" :disabled="!selectedFile">
            {{ t("upload.submit") }}
          </button>
          <button
            v-if="selectedFile"
            type="button"
            class="btn btn-ghost"
            @click="onReset"
          >
            {{ t("upload.reselect") }}
          </button>
        </div>
      </form>
    </div>
  </section>
</template>
