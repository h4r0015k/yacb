import express from "express";
import { configDotenv } from "dotenv";
configDotenv();

const app = express();
const port = process.env.EXPRESS_PORT;

app.post("/chat", (req, res) => {});

app.listen(port, () => {
  console.log("");
});
