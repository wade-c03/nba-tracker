const services = require("./services.js");
const dtos = require("./dtos.js");

//all of the eror things and properties are from services with handling the errors
function sendError(res, error) {
  if (error.status) {
    res.status(error.status).json({ message: error.message, errors: error.errors });
  } else if (error.name === "CastError") {
    res.status(400).json({ message: "Invalid id", errors: {} });
  } else {
    res.status(500).json({ message: "Server error", errors: {} });
  }
}

/*services.getRatings() returns a Promise (all the promises come from services). 
.then gets the array of ratings when it's ready. 
ratings.map(dtos.toRatingResponse --> from the dtos file) 
turns every database document into a plain
{ id, game, stars, review } object. res.json sends them*/

function getRatings(req, res) {
  services
    .getRatings()
    .then((ratings) => {
      res.json(ratings.map(dtos.toRatingResponse));
    })
    .catch((error) => sendError(res, error));
}

/*req.body is the JSON the page sent already turned into an object 
by bodyParser which we highlights in server
*/

function addRating(req, res) {
/*dtos.toRatingRequest keeps only game stars and review, so extra fields
someone sends are ignored*/
  const rating = dtos.toRatingRequest(req.body);
  services
    .addRating(rating)
/*If it saves, we send 201 Created the status code for "a new thing was made"
with the saved rating*/
    .then((saved) => {
      res.status(201).json(dtos.toRatingResponse(saved));
    })
    .catch((error) => sendError(res, error));
}

function deleteRating(req, res) {
  services
    .deleteRating(req.params.id) // :id part of the url
    .then(() => {
      res.json({ message: "Rating deleted" });
    })
    .catch((error) => sendError(res, error));
}

// makes it so it can be available when we do the require stuff, specifically the functions
module.exports = { getRatings, addRating, deleteRating };
