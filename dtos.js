// What the server accepts from the browser
function toRatingRequest(body) {
  let review = body.review;
  if (review === undefined) {
    review = "";
  }
  return { game: body.game, stars: body.stars, review: review };
}

// What the server sends back to the browser
function toRatingResponse(rating) {
  return { id: rating._id, game: rating.game, stars: rating.stars, review: rating.review };
}

module.exports = { toRatingRequest, toRatingResponse };
