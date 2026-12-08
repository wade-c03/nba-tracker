const models = require("./models.js");

// Reference: https://mongoosejs.com/docs/queries.html
function getRatings() {
  return models.Rating.find();
}

function addRating(rating) {
  return models.Rating.create(rating);
}

function deleteRating(id) {
  return models.Rating.findByIdAndDelete(id);

}

function findRatingByGame(game){
  return models.Rating.findOne({game:game});
}

module.exports = { getRatings, addRating, deleteRating, findRatingByGame };
