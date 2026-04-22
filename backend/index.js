require("dotenv").config();

const mongoose = require("mongoose");
const app = require("./app");

const PORT = process.env.PORT || 3002;
const url = process.env.MONGO_URL;

if (require.main === module) {
  app.listen(PORT, async () => {
    console.log("App started!");
    await mongoose.connect(url);
    console.log("DB connected");
  });
}

module.exports = app;
