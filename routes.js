const controllers = require("./controllers.js");

function routes(app) {
  app.get("/api/ratings", controllers.getRatings);
  app.post("/api/ratings", controllers.addRating);
  app.delete("/api/ratings/:id", controllers.deleteRating);
}

module.exports = routes;
