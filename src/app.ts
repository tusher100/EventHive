import express, { type Application } from "express";

const app: Application = express();

app.use(express.json());
app.use(express.text());

app.get("/", (req, res) => {
  res.send("Hello World! This is root route");
});

export default app;
