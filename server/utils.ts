export function parseJsonFromText(text: string): Record<string, any> {
  text = text.trim();

  // 处理 markdown 代码块
  if (text.includes("```json")) {
    const start = text.indexOf("```json") + 7;
    const end = text.indexOf("```", start);
    text = text.slice(start, end).trim();
  } else if (text.includes("```")) {
    const start = text.indexOf("```") + 3;
    const end = text.indexOf("```", start);
    text = text.slice(start, end).trim();
  }

  // 多次尝试提取 JSON
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return JSON.parse(text);
    } catch {
      // 尝试裁剪到 {} 范围内
      const jsonStart = text.indexOf("{");
      const jsonEnd = text.lastIndexOf("}") + 1;
      if (jsonStart !== -1 && jsonEnd > jsonStart) {
        text = text.slice(jsonStart, jsonEnd);
        try {
          return JSON.parse(text);
        } catch {
          if (attempt === 0) {
            text = fixCommonJsonIssues(text);
          }
        }
      }
    }
  }

  throw new Error(`Unable to parse JSON from text: ${text.slice(0, 200)}...`);
}

function fixCommonJsonIssues(text: string): string {
  text = text.replace(/,\s*}/g, "}");       // 去除尾部逗号
  text = text.replace(/,\s*]/g, "]");       // 去除数组尾部逗号
  text = text.replace(/'/g, '"');           // 单引号转双引号
  text = text.replace(/([{,]\s*)(\w+)(\s*:)/g, '$1"$2"$3'); // 无引号 key 加引号
  return text;
}
