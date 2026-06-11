<script setup lang="ts">
import { ref } from "vue";
import { useI18n } from "../i18n";
import type { Locale } from "../i18n";
import { compressImage, formatSize } from "../utils/imageCompress";

const { t, locale, setLocale, locales, localeLabels } = useI18n();

const emit = defineEmits<{ analyze: [file: File] }>();

const fileInput = ref<HTMLInputElement>();
const previewUrl = ref("");
const selectedFile = ref<File | null>(null);
const isDragOver = ref(false);
const compressInfo = ref(""); // 压缩提示文字

function onFileChange(e: Event) {
  const input = e.target as HTMLInputElement;
  if (input.files?.length) {
    handleFile(input.files[0]);
  }
}

async function handleFile(file: File) {
  compressInfo.value = "";

  try {
    const result = await compressImage(file);

    selectedFile.value = result.file;
    if (result.wasCompressed) {
      compressInfo.value = t("upload.compressed", {
        original: formatSize(result.originalSize),
        compressed: formatSize(result.compressedSize),
      });
    }
  } catch {
    // 压缩失败时回退使用原始文件
    selectedFile.value = file;
  }

  // 用压缩后的文件（或原始文件）生成预览
  const reader = new FileReader();
  reader.onload = () => { previewUrl.value = reader.result as string; };
  reader.readAsDataURL(selectedFile.value);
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
  compressInfo.value = "";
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

        <p v-if="compressInfo" class="compress-info">{{ compressInfo }}</p>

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
