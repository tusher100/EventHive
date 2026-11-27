import express from "express";
import { config } from "./config/env";

const app = express()
const port = config.port

app.get('/', (req, res) => {
  res.send('Hello World!')
})

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})