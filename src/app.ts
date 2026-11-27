import express, { type Application } from "express";

const app: Application = express();

app.get("/", (req, res) => {
  res.send("Hello World! This is root route");
});

export default app;
