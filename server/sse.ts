import type { Response } from "express";

export function formatSSE(event: string, data: Record<string, unknown>): string {
  const payload = JSON.stringify(data);
  const lines = [`event: ${event}`];
  for (const line of payload.split("\n")) {
    lines.push(`data: ${line}`);
  }
  return lines.join("\n") + "\n\n";
}

/**
 * 启动 SSE keepalive 定时器，每隔 intervalMs 毫秒发送一个注释行，
 * 防止客户端在长时间无数据时超时断开连接。
 * 返回 stop 函数用于停止定时器。
 */
export function startKeepAlive(res: Response, intervalMs: number = 10_000): () => void {
  const timer = setInterval(() => {
    res.write(": keepalive\n\n");
  }, intervalMs);

  console.log(`[sse] keepalive 已启动，间隔 ${intervalMs}ms`);

  return () => {
    clearInterval(timer);
    console.log("[sse] keepalive 已停止");
  };
}
