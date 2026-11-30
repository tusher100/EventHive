import express, { type Application } from "express";
import { authRouter } from "./modules/auth/auth.route.js";
import { eventRoute } from "./modules/event/event.route.js";
import { bookingRoute } from "./modules/booking/booking.route.js";
import globaleErrorHandler from "./middleware/error.middleware.js";

const app: Application = express();

app.use(express.json());
app.use(express.text());

app.get("/", (req, res) => {
  res.send("Hello World! This is root route");
});

app.use("/api/v1/auth", authRouter);
app.use("/api/v1", eventRoute);
app.use("/api/v1", bookingRoute);

app.use(globaleErrorHandler);

export default app;
