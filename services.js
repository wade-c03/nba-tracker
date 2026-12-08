const data = require("./data.js");

function makeError(status, message, errors) {
  const error = new Error(message);
  error.status = status;
  error.errors = errors;
  return error;
}
//makes a new promise that always fails immediatly 
function fail(error) {
  return new Promise((resolve, reject) => reject(error));
}

// Server-side validation
// we check type and input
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

//calls the functions from data.js
function getRatings() {
  return data.getRatings();
}

// Checks the new rating with checkRating first.
// If anything is wrong, returns a failed Promise with a 400 error
// so the controller's .catch sends the error messages back.
// If it's valid, passes it to the data layer to save in MongoDB.
function addRating(rating) {
  const check = checkRating(rating);
  if (!check.valid) {
    return fail(makeError(400, "Please fix the errors below.", check.errors));
  }
  return data.findRatingByGame(rating.game).then((existing)=>{
    if(existing){
      throw makeError (409, "This game already has a rating.", {game: "You already rated this game. Delete the old rating to rate it again"});
    }
    return data.addRating(rating);
  });
}

function deleteRating(id) {
  return data.deleteRating(id).then((deleted) => {
    if (!deleted) {
      throw makeError(404, "Rating not found", {});
    }
    return deleted;
  });
}
// makes it so it can be available when we do the require stuff, specifically the functions

module.exports = { getRatings, addRating, deleteRating };
