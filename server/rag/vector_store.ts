import { LanceDB } from "@langchain/community/vectorstores/lancedb";
import { OpenAIEmbeddings } from "@langchain/openai";
import { Document } from "@langchain/core/documents";
import { connect } from "@lancedb/lancedb";
import { config } from "../config.js";

function getEmbeddings(): OpenAIEmbeddings {
  return new OpenAIEmbeddings({
    model: config.embeddingModel,
    apiKey: config.embeddingApiKey,
    configuration: { baseURL: config.embeddingBaseUrl },
  });
}

export async function createVectorStore(docs: Document[]): Promise<void> {
  await LanceDB.fromDocuments(docs, getEmbeddings(), {
    uri: config.lancedbUri,
    tableName: "traffic_laws",
  });
}

export async function loadVectorStore(): Promise<LanceDB> {
  const db = await connect(config.lancedbUri);
  const table = await db.openTable("traffic_laws");
  return new LanceDB(getEmbeddings(), { table });
}
