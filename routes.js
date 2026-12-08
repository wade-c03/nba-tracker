const controllers = require("./controllers.js");

// once the express app is added it gives the app server 
//these routes and what functions from controllers.js to use
function routes(app) {
  //when this route is used as a get use this function
  app.get("/api/ratings", controllers.getRatings);
  // when the same route is used use addRating function
  app.post("/api/ratings", controllers.addRating);
  // same concept
  app.delete("/api/ratings/:id", controllers.deleteRating);
}
// makes it so it can be available when we do the require stuff, specifically the functions
module.exports = routes;
