import express from "express";
import { configDotenv } from "dotenv";
import { ChatOllama, OllamaEmbeddings } from "@langchain/ollama";
import { QdrantVectorStore } from "@langchain/qdrant";
import cors from "cors"

configDotenv();

const app = express();
const port = process.env.EXPRESS_PORT;

app.use(cors())
app.use(express.json());

app.post("/chat", async (req, res) => {
  try {
    const { messages } = req.body || {};

    if (!messages) {
      return res.status(400).send("Please provide messages");
    }

    let [_, newMessage] = messages[messages.length - 1];

    // model used for generating embeddings
    const embeddings = new OllamaEmbeddings({
      model: process.env.EMBEDDING_OLLAMA_MODEL,
      url: process.env.EMBEDDING_OLLAMA_URL,
    });

    const vectorStore = await QdrantVectorStore.fromExistingCollection(
      embeddings,
      {
        url: process.env.QDRANT_URL,
        collectionName: process.env.QDRANT_COLLECTION_NAME,
      }
    );

    // generate meaning from text
    const embed = await vectorStore.similaritySearchWithScore(newMessage, 6);
    const context = embed.map((em) => em[0].pageContent).join("\n");

    const llm = new ChatOllama({
      model: process.env.OLLAMA_LLM_MODEL,
      temperature: 0,
    });

    const updatedMessages = [
      ...messages.slice(0, messages.length - 1),
      ["human", `context:${context}  query:${newMessage}`],
    ];

    const response = await llm.invoke([
      [
        "system",
        "system prompt here",
      ],
      ...updatedMessages,
    ]);

    res.send([
      ...messages,
      ["ai", response.content.replace(/<think>.*<\/think>/gsi, "")],
    ]);
  } catch (error) {
    res.status(500).send(error);
  }
});

app.listen(port, () => {
  console.log(`bot up on port: ${port}`);
});
