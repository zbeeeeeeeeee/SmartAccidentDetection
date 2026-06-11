import { ref } from "vue";
import zhCN from "./zh-CN";
import zhTW from "./zh-TW";
import en from "./en";

export type Locale = "zh-CN" | "zh-TW" | "en";
export type I18nMessages = typeof zhCN;

const messages: Record<Locale, I18nMessages> = {
  "zh-CN": zhCN,
  "zh-TW": zhTW,
  en,
};

const localeLabels: Record<Locale, string> = {
  "zh-CN": "简体中文",
  "zh-TW": "繁體中文",
  en: "English",
};

const locale = ref<Locale>((localStorage.getItem("locale") as Locale) || "zh-CN");

export function useI18n() {
  function t(path: string, params?: Record<string, string | number>): string {
    const keys = path.split(".");
    let value: any = messages[locale.value];
    for (const key of keys) {
      value = value?.[key];
    }
    if (typeof value !== "string") return path;

    if (params) {
      return value.replace(/\{(\w+)\}/g, (_, k) => String(params[k] ?? `{${k}}`));
    }
    return value;
  }

  function setLocale(l: Locale) {
    locale.value = l;
    localStorage.setItem("locale", l);
  }

  return {
    locale,
    t,
    setLocale,
    locales: Object.keys(messages) as Locale[],
    localeLabels,
  };
}
