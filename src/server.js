const express = require("express");
const questionRoutes = require("./routes/questionRoutes");
const optionRoutes = require("./routes/optionRoutes");
const database = require("./models/database");

const app = express();
const port = Number(process.env.PORT) || 8000;

app.disable("x-powered-by");
app.use(express.json({ limit: "32kb" }));
app.use(express.urlencoded({ extended: false, limit: "32kb" }));
app.get("/", (_req, res) => {
  res
    .status(200)
    .send(
      "Welcome to the Polling API. Use /questions and /options endpoints to interact with the API.",
    );
});

app.use("/questions", questionRoutes);
app.use("/options", optionRoutes);
app.get("/health", (_req, res) => res.json({ status: "ok" }));
app.use((_req, res) => res.status(404).json({ error: "route not found" }));
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "invalid request body" });
});

if (require.main === module) {
  database
    .initialize()
    .then(() => {
      app.listen(port, () =>
        console.log(`Polling API listening at http://localhost:${port}`),
      );
    })
    .catch((error) => {
      console.error("Failed to initialize the database:", error);
      process.exitCode = 1;
    });
}

module.exports = app;
