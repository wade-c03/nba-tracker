const data = require("./data.js");

function makeError(status, message, errors) {
  const error = new Error(message);
  error.status = status;
  error.errors = errors;
  return error;
}

function fail(error) {
  return new Promise((resolve, reject) => reject(error));
}

// Server-side validation
function checkRating(rating) {
  const errors = {};
  let valid = true;

  if (typeof rating.game !== "string" || rating.game.trim() === "") {
    errors.game = "Pick a game to rate.";
    valid = false;
  } else if (rating.game.length > 100) {
    errors.game = "The game name is too long.";
    valid = false;
  }

  if (typeof rating.stars !== "number" || rating.stars !== Math.round(rating.stars) || rating.stars < 1 || rating.stars > 5) {
    errors.stars = "Stars must be a whole number from 1 to 5.";
    valid = false;
  }

  if (typeof rating.review !== "string") {
    errors.review = "The review must be text.";
    valid = false;
  } else if (rating.review.length > 200) {
    errors.review = "The review can be at most 200 characters.";
    valid = false;
  } else if (rating.review.includes("<") || rating.review.includes(">")) {
    errors.review = "The review can't contain < or >.";
    valid = false;
  }

  return { valid, errors };
}

function getRatings() {
  return data.getRatings();
}

function addRating(rating) {
  const check = checkRating(rating);
  if (!check.valid) {
    return fail(makeError(400, "Please fix the errors below.", check.errors));
  }
  return data.addRating(rating);
}

function deleteRating(id) {
  return data.deleteRating(id).then((deleted) => {
    if (!deleted) {
      throw makeError(404, "Rating not found", {});
    }
    return deleted;
  });
}

module.exports = { getRatings, addRating, deleteRating };
