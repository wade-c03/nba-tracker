// needed all of these to pull from packages
const express = require("express");
const bodyParser = require("body-parser");
const mongoose = require("mongoose");
//these next two are our files
const env = require("./env.js");
const routes = require("./routes.js");

//gives app our express app and creates it
const app = express();
//gives port which port to run on, if specifies it runs that or if it is not it will run on port 3000 
const port = process.env.PORT || 3000;

/* every request will be ran on this before it reaches a route so that it can be put into the proper 
format as a JS object req.body (req is parameter we named in controllers and 
.body is from express and is fixed) from the package we gave the variable bodyParser*/
app.use(bodyParser.json());

// Serves index.html, style.css and app.js from the public folder
// Reference: https://expressjs.com/en/starter/static-files.html
app.use(express.static("public"));

//gives the function routes app which is defines in the routes file and added as required here
routes(app);

// connects our Atlas DB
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
