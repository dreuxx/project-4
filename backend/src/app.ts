import { observations } from "./observations.ts";
import express from "express";
import cors from "cors";
import { handleError, HttpError } from "./errors.ts";

const app = express();
app.use((req, res, next) => {
  const path = req.path;
  res.on("finish", () => console.info(req.method, path, res.statusCode));
  next();
});
app.use(
  cors({
    origin: (process.env.CLIENT_ORIGIN || "http://localhost:5173")
      .split(",")
      .map((s) => s.trim()),
  }),
);
app.use(express.json({ limit: "16kb" }));
app.get("/", (_req, res) => {
  res.json({ name: "RNA notebook API", observations: "/api/observations" });
});
app.use("/api/observations", observations);
app.use((_req, _res, next) => next(new HttpError(404, "Route not found.")));
app.use(handleError);
export default app;
