import { RecursiveCharacterTextSplitter } from "langchain/text_splitter";
import { OllamaEmbeddings } from "@langchain/ollama";
import { TextLoader } from "langchain/document_loaders/fs/text";
import { configDotenv } from "dotenv";
import { QdrantVectorStore } from "@langchain/qdrant";

configDotenv();

const ingest = async () => {
  let [_, _current, filePath, chunkSize, chunkOverlap] = process.argv;

  if (!filePath) {
    throw Error("Please provide file which needs to be parsed!");
  }

  // model used for generating embeddings
  const embeddings = new OllamaEmbeddings({
    model: process.env.EMBEDDING_OLLAMA_MODEL,
    url: process.env.EMBEDDING_OLLAMA_URL,
  });

  // chunk data
  console.log("Generating chunks...");
  const chunkedData = await generateChunks(filePath, chunkSize, chunkOverlap);

  // vector store used for storing embeddings
  const vectorStore = await QdrantVectorStore.fromExistingCollection(
    embeddings,
    {
      url: process.env.QDRANT_URL,
      collectionName: process.env.QDRANT_COLLECTION_NAME,
    }
  );

  console.log("Loading db with embeddings...");
  await vectorStore.addDocuments(chunkedData);
};

const generateChunks = async (filePath, chunkSize = 800, chunkOverlap = 80) => {
  const loader = new TextLoader(filePath);
  const fileContent = await loader.load();
  const textSplitter = new RecursiveCharacterTextSplitter({
    chunkSize,
    chunkOverlap,
  });

  return textSplitter.splitDocuments(fileContent);
};

ingest();
