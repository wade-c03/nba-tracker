const services = require("./services.js");
const dtos = require("./dtos.js");

function sendError(res, error) {
  if (error.status) {
    res.status(error.status).json({ message: error.message, errors: error.errors });
  } else if (error.name === "CastError") {
    res.status(400).json({ message: "Invalid id", errors: {} });
  } else {
    res.status(500).json({ message: "Server error", errors: {} });
  }
}

function getRatings(req, res) {
  services
    .getRatings()
    .then((ratings) => {
      res.json(ratings.map(dtos.toRatingResponse));
    })
    .catch((error) => sendError(res, error));
}

function addRating(req, res) {
  const rating = dtos.toRatingRequest(req.body);
  services
    .addRating(rating)
    .then((saved) => {
      res.status(201).json(dtos.toRatingResponse(saved));
    })
    .catch((error) => sendError(res, error));
}

function deleteRating(req, res) {
  services
    .deleteRating(req.params.id)
    .then(() => {
      res.json({ message: "Rating deleted" });
    })
    .catch((error) => sendError(res, error));
}

module.exports = { getRatings, addRating, deleteRating };
