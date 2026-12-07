const mongoose = require("mongoose");

const ratingSchema = new mongoose.Schema({
  game: { type: String, required: true },
  stars: { type: Number, required: true },
  review: { type: String, default: "" },
});

const Rating = mongoose.model("Rating", ratingSchema);

module.exports = { Rating };
