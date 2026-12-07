const express = require("express");
const bodyParser = require("body-parser");
const mongoose = require("mongoose");
const env = require("./env.js");
const routes = require("./routes.js");

const app = express();
const port = process.env.PORT || 3000;

app.use(bodyParser.json());

// Serves index.html, style.css and app.js from the public folder
// Reference: https://expressjs.com/en/starter/static-files.html
app.use(express.static("public"));

routes(app);

mongoose
  .connect(env.MONGODB_URI)
  .then(() => {
    app.listen(port, () => {
      console.log(`NBA Tracker running at http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.log("Could not connect to MongoDB:", error.message);
  });
