const mongoose = require("mongoose");

// what every rating has
const ratingSchema = new mongoose.Schema({
  game: { type: String, required: true },
  stars: { type: Number, required: true },
  review: { type: String, default: "" },
});

// giving the model the name
const Rating = mongoose.model("Rating", ratingSchema);

// makes it so it can be available when we do the require stuff, specifically the functions

module.exports = { Rating };
