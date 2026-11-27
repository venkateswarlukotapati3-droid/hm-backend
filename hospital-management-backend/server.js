require("dotenv").config();

const app = require("./app");

const initDb = require("./config/initDb");

const PORT = process.env.PORT || 5000;

// Initialize Multi-Tenant DB Schema and then listen
initDb().finally(() => {
  app.listen(PORT, () => {
    console.log(`Server running at ${PORT}`);
  });
});