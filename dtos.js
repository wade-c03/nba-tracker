// What the server accepts from the browser
function toRatingRequest(body) {
  let review = body.review; // grabs the review parameter and if it is undefined we give it an emtpty string
  if (review === undefined) {
    review = "";
  }
  return { game: body.game, stars: body.stars, review: review };
}

// What the server sends back to the browser
function toRatingResponse(rating) {
  return { id: rating._id, game: rating.game, stars: rating.stars, review: rating.review };
}
// makes it so it can be available when we do the require stuff, specifically the functions

module.exports = { toRatingRequest, toRatingResponse };
