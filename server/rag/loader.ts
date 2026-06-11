import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { TextLoader } from "@langchain/classic/document_loaders/fs/text";
import { Document } from "@langchain/core/documents";
import * as fs from "fs";
import * as path from "path";

export async function loadTrafficLaws(directory: string = "../data/traffic_laws/"): Promise<Document[]> {
  const files = fs.readdirSync(directory).filter(f => f.endsWith(".txt"));
  const docs: Document[] = [];

  for (const file of files) {
    const loader = new TextLoader(path.join(directory, file));
    const loaded = await loader.load();
    docs.push(...loaded);
  }

  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 500,
    chunkOverlap: 50,
    separators: ["\n\n", "\n", "。", "；", ".", ";", " "],
  });

  return splitter.splitDocuments(docs);
}
