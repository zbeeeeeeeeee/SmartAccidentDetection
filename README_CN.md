<p align="center">
  <em>English docs: <a href="./README.md">README.md</a></em>
</p>

---

# SmartTrans — 智能交通事故图像分析

一套智能交通事故图像分析系统。上传事故照片，系统自动完成：

1. **视觉分析** — Qwen-VL 分析事故场景：涉事车辆、碰撞点、道路状况、交通信号、损毁情况。
2. **法规检索** — 从 LanceDB 向量库中通过语义搜索检索相关交通法规条文。
3. **责任判定** — DeepSeek 结合视觉分析结果与检索到的法规，生成结构化的责任判定结论。

## 技术栈

| 层级 | 技术 |
|------|------|
| 前端 | Vue 3、TypeScript、Vite |
| 后端 | Express 5、TypeScript、tsx |
| AI / 大模型 | Qwen-VL（视觉）、DeepSeek（推理）、Qwen3-Embedding-8B（嵌入） |
| 向量数据库 | LanceDB（嵌入式，本地磁盘存储） |
| 大模型框架 | LangChain（`@langchain/openai`、`@langchain/community`） |
| 数据校验 | Zod |
| 包管理器 | pnpm（monorepo） |

## 项目结构

```
SmartTrans_nodejs_demo/
├── client/                 # Vue 3 前端
│   └── src/
│       ├── i18n/           # 国际化（简体中文、繁体中文、英文）
│       ├── App.vue         # 根组件
│       └── useAnalysis.ts  # 分析流程组合式函数
├── server/                 # Express 5 后端
│   ├── agents/             # LLM 智能体（视觉分析 + 责任判定）
│   ├── api/                # 路由处理
│   ├── rag/                # LanceDB 向量库 + 文档加载器
│   ├── models/             # Zod 数据模型
│   └── index.ts            # 入口文件
├── data/
│   ├── traffic_laws/       # 交通法规 .txt 源文件
│   └── lancedb/            # LanceDB 持久化存储（已 gitignore）
└── .env                    # API 密钥与配置（已 gitignore）
```

## 快速开始

### 环境要求

- **Node.js** ≥ 18
- **pnpm** ≥ 8

### 安装

```bash
pnpm install
```

### 配置

在项目根目录创建 `.env` 文件：

```env
# Qwen 视觉模型（阿里云 DashScope）
QWEN_API_KEY=sk-your-key-here
QWEN_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
QWEN_VISION_MODEL=qwen-vl-plus

# DeepSeek
DEEPSEEK_API_KEY=sk-your-key-here
DEEPSEEK_BASE_URL=https://api.deepseek.com/v1
DEEPSEEK_MODEL=deepseek-chat

# 嵌入模型（阿里云 DashScope）
EMBEDDING_API_KEY=sk-your-key-here
EMBEDDING_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
EMBEDDING_MODEL=text-embedding-v2

# LanceDB
LANCEDB_URI=./data/lancedb

# 服务端口
PORT=8000
```

> **提示：** 三组模型默认均使用阿里云 DashScope 作为 API 网关，也可替换为任意兼容 OpenAI 接口的服务端点。

### 开发

```bash
pnpm dev              # 同时启动服务端 (:8000) + 客户端 (:5173)
pnpm dev:server       # 仅启动服务端（热重载）
pnpm dev:client       # 仅启动客户端（HMR）
```

浏览器打开 **http://localhost:5173**。

### 生产构建

```bash
pnpm build            # 构建客户端（vue-tsc + vite build → client/dist/）
pnpm start            # 启动生产服务器 (:8000，同时提供 API + 静态文件)
```

## 数据流程

```
┌──────────┐     POST /api/vision/analyze      ┌──────────┐
│  上传图片 │ ────────────────────────────────→ │  Qwen-VL  │
│          │     (multipart form-data)          │  视觉分析  │
└──────────┘                                    └────┬─────┘
                                                    │ 场景分析 JSON
                                                    ▼
┌──────────────┐   POST /api/liability/assess  ┌──────────┐
│   前端渲染    │ ←───────────────────────────── │ DeepSeek  │
│   结果展示    │     结构化 JSON 结果             │  推理判定  │
└──────────────┘                                └────┬─────┘
                                                     ▲
                                                     │ 相关法规条文
                                               ┌─────┴─────┐
                                               │  LanceDB   │
                                               │  向量数据库  │
                                               └───────────┘
```

## API 接口

| 方法 | 路径 | 说明 |
|------|------|------|
| `POST` | `/api/vision/analyze` | 上传图片（multipart），返回场景分析 JSON |
| `POST` | `/api/liability/assess` | 接收视觉分析结果与语言参数，返回责任判定 JSON |

## 国际化

前端支持三种语言：**简体中文**、**繁体中文**、**英文**。分析请求会携带当前语言参数，后端据此返回对应语言的分析结果。

## 配置参考

所有环境变量及默认值详见 [server/config.ts](server/config.ts)。

## 许可证

MIT
