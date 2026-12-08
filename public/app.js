// app.js runs in the browser. it gets nba data from espn with fetch and shows it on the page.
// it also saves, loads and deletes game ratings by calling our own server at /api/ratings.

// the start of every espn web address so we don't retype it in every function
const ESPN = "https://site.api.espn.com/apis/site/v2/sports/basketball/nba";
// espn keeps player stats at a different address so it gets its own constant
const ESPN_STATS = "https://site.web.api.espn.com/apis/common/v3/sports/basketball/nba";

// grabs the team dropdown from the page so we can read which team is picked
const teamSelect = document.getElementById("team");
// grabs the card where the roster or schedule table goes
const teamContent = document.getElementById("teamContent");
// grabs the card where one player's stats go
const playerBox = document.getElementById("player");

let roster = [];       
let pickedGame = null; 

// espn sends a score as text, as an object, or not at all before a game starts
// this gives back the score as text no matter which one espn sent
function scoreOf(team) {
  if (!team.score) return "";                                   
  if (team.score.displayValue) return team.score.displayValue; 
  return team.score;                                            
}

// turns espn's date like "2026-11-10T00:30Z" into something readable like "Mon, Nov 9" in your time zone
function niceDate(isoDate) {
  return new Date(isoDate).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

// ---------- Roster ----------
// gets the picked team's players from espn and shows them in a table
function showRoster() {
  // puts the picked team's name (like "Boston Celtics") in the blue banner
  document.getElementById("teamName").textContent = teamSelect.options[teamSelect.selectedIndex].text;
  // clears the old player's stats
  playerBox.innerHTML = "";
  // shows loading while we wait for espn
  teamContent.innerHTML = `<p class="muted">Loading...</p>`;

  fetch(`${ESPN}/teams/${teamSelect.value}/roster`)
    .then((response) => response.json()) 
    .then((data) => {
      roster = data.athletes;
      let rows = "";
      roster.forEach((player, i) => {
        // i is the player's spot in the list, the name button passes it to showPlayer
        // || "-" shows a dash when espn has no jersey, height or age
        rows += `
          <tr>
            <td>${player.jersey || "-"}</td>
            <td class="name"><button type="button" class="link" onclick="showPlayer(${i})">${player.displayName}</button></td>
            <td>${player.position.abbreviation}</td>
            <td>${player.displayHeight || "-"}</td>
            <td>${player.age || "-"}</td>
          </tr>`;
      });
      // puts the heading row and all the player rows into the card
      teamContent.innerHTML = `
        <table>
          <tr><th scope="col">#</th><th scope="col">Player</th><th scope="col">Pos</th><th scope="col">Height</th><th scope="col">Age</th></tr>
          ${rows}
        </table>
        <p class="muted">Click a player to see their stats.</p>`;
    })
    .catch(() => {
      // espn didn't answer or sent something wrong so we show an error
      teamContent.innerHTML = `<p class="muted">Could not load the roster.</p>`;
    });
}

// ---------- Schedule ----------
// gets the picked team's games from espn and shows them in a table
function showSchedule() {
  playerBox.innerHTML = "";
  teamContent.innerHTML = `<p class="muted">Loading...</p>`;

  fetch(`${ESPN}/teams/${teamSelect.value}/schedule`)
    .then((response) => response.json()) 
    .then((data) => {
      let rows = "";
      // goes through every game on the schedule
      data.events.forEach((event) => {
        const game = event.competitions[0]; 
        const home = game.competitors[0];   
        const away = game.competitors[1];   
        // one row per game: date, matchup like LAL @ BOS, score, and status like Final
        rows += `
          <tr>
            <td>${niceDate(event.date)}</td>
            <td>${away.team.abbreviation} @ ${home.team.abbreviation}</td>
            <td>${scoreOf(away)} - ${scoreOf(home)}</td>
            <td class="muted">${game.status.type.shortDetail}</td>
          </tr>`;
      });
      // puts the heading row and all the game rows into the card
      teamContent.innerHTML = `
        <table>
          <tr><th scope="col">Date</th><th scope="col">Game</th><th scope="col">Score</th><th scope="col">Status</th></tr>
          ${rows}
        </table>`;
    })
    .catch(() => {
      // espn didn't answer so we show an error
      teamContent.innerHTML = `<p class="muted">Could not load the schedule.</p>`;
    });
}

// ---------- Player stats ----------
// gets one player's season averages from espn and shows them as tiles
// i is the player's spot in the roster list, passed in from the name button
function showPlayer(i) {
  // grabs the clicked player from the saved roster
  const player = roster[i];
  // shows loading and scrolls down to the player card
  playerBox.innerHTML = `<p class="muted">Loading ${player.displayName}...</p>`;
  playerBox.scrollIntoView({ behavior: "smooth" });

  // asks espn for this player's stats using his espn id
  fetch(`${ESPN_STATS}/athletes/${player.id}/stats`)
    .then((response) => response.json()) 
    .then((data) => {
      // espn splits stats into groups, we look for the one named "averages"
      let averages;
      data.categories.forEach((category) => {
        if (category.name === "averages") averages = category;
      });
      // statistics has one entry per season, oldest first, so the last one is the newest season
      const latest = averages.statistics[averages.statistics.length - 1];

      // labels are the stat names like PTS and stats are the numbers in the same order
      // so label j goes with number j and each pair becomes one tile like "27.5 PTS"
      let tiles = "";
      averages.labels.forEach((label, j) => {
        tiles += `<div class="tile"><strong>${latest.stats[j]}</strong><span>${label}</span></div>`;
      });

      // puts the name, jersey, position, season and the tiles into the player card
      playerBox.innerHTML = `
        <h2>${player.displayName}</h2>
        <p class="muted">#${player.jersey || "-"} · ${player.position.displayName} · ${latest.season.displayName} averages</p>
        <div class="tiles">${tiles}</div>`;
    })
    .catch(() => {
      // happens if espn fails or the player has no stats yet (like a rookie with no games)
      playerBox.innerHTML = `<p class="muted">No stats yet for ${player.displayName}.</p>`;
    });
}

// ---------- Scores ----------
// gets every nba game on the picked date from espn and shows a card for each one
function showGames() {
  // grabs the date from the date picker, it looks like "2026-12-07" or "" if nothing is picked
  const date = document.getElementById("date").value;
  // grabs the box the game cards go in
  const gamesBox = document.getElementById("games");
  // with no date espn gives today's games
  let url = `${ESPN}/scoreboard`;
  // if a date is picked we remove the dashes because espn wants it like 20261207
  if (date) url += "?dates=" + date.replaceAll("-", "");

  gamesBox.innerHTML = `<p class="muted">Loading...</p>`;
  fetch(url)
    .then((response) => response.json()) 
    .then((data) => {
      let cards = "";
      // goes through every game that day
      data.events.forEach((event) => {
        const game = event.competitions[0]; 
        const home = game.competitors[0];   
        const away = game.competitors[1];   
        // the short name we save with a rating, like "LAL @ BOS, Sun, Dec 7"
        const label = `${away.team.abbreviation} @ ${home.team.abbreviation}, ${niceDate(event.date)}`;

        let rateButton = `<p class="muted">You can rate this game after it ends.</p>`;
        if (game.status.type.completed) {
          rateButton = `<button type="button" class="outline" onclick="pickGame('${label}')">Rate this game</button>`;
        }

        // one card per game: status, each team and score, and a button that picks this game to rate
        cards += `
          <div class="card game">
            <p class="status">${game.status.type.shortDetail}</p>
            <p><span>${away.team.displayName}</span><strong>${scoreOf(away)}</strong></p>
            <p><span>${home.team.displayName}</span><strong>${scoreOf(home)}</strong></p>
            ${rateButton}
          </div>`;
      });
      // shows the cards, or a message if there were no games that day
      gamesBox.innerHTML = cards || `<p class="muted">No games that day.</p>`;
    })
    .catch(() => {
      // espn didn't answer so we show an error
      gamesBox.innerHTML = `<p class="muted">Could not load games.</p>`;
    });
}

// ---------- My Ratings (saved in MongoDB through our server) ----------
// runs when you click "Rate this game", label is the game's short name
function pickGame(label) {
  // saves which game we're rating so saveRating can send it
  pickedGame = label;
  // shows which game you picked above the form
  document.getElementById("pickedGame").textContent = `Rating: ${label}`;
  // clears the "pick a game first" error since you just picked one
  document.getElementById("gameError").textContent = "";
  // scrolls down to the ratings form
  document.getElementById("ratings").scrollIntoView({ behavior: "smooth" });
}

// gets every saved rating from our server (GET /api/ratings) and shows them as cards
function showRatings() {
  fetch("/api/ratings") // no options means it's a GET request to our own server
    .then((response) => response.json()) // turns our server's reply into an array of ratings
    .then((ratings) => {
      let cards = "";
      // one card per rating
      ratings.forEach((rating) => {
        // "★".repeat(4) gives 4 full stars and "☆".repeat(5 - 4) fills the rest with empty stars
        // the delete button passes the rating's mongodb id to deleteRating
        cards += `
          <div class="card rating">
            <div>
              <strong>${rating.game}</strong>
              <span class="stars">${"★".repeat(rating.stars)}${"☆".repeat(5 - rating.stars)}</span>
              <p class="muted">${rating.review}</p>
            </div>
            <button type="button" class="outline" onclick="deleteRating('${rating.id}')">Delete</button>
          </div>`;
      });
      // shows the cards, or a message if there are no ratings saved yet
      document.getElementById("ratingsList").innerHTML = cards || `<p class="muted">No ratings yet.</p>`;
    })
    .catch(() => {
      // our server didn't answer so we show an error
      document.getElementById("ratingsList").innerHTML = `<p class="muted">Could not load ratings.</p>`;
    });
}

// empties all the error and status messages before we try to save again
function clearRatingMessages() {
  document.getElementById("gameError").textContent = "";
  document.getElementById("starsError").textContent = "";
  document.getElementById("reviewError").textContent = "";
  document.getElementById("ratingMessage").textContent = "";
}

// shows the errors our server sent back, each one under its own input
// data looks like { message, errors: { game, stars, review } }
// || "" shows nothing instead of the word undefined when a field has no error
function showServerErrors(data) {
  document.getElementById("ratingMessage").textContent = data.message;
  document.getElementById("gameError").textContent = data.errors.game || "";
  document.getElementById("starsError").textContent = data.errors.stars || "";
  document.getElementById("reviewError").textContent = data.errors.review || "";
}

// runs when you click "Save rating", checks the rating and then sends it to our server (POST /api/ratings)
function saveRating() {
  // clears old messages first
  clearRatingMessages();

  // builds the rating object we're going to send
  const rating = {
    game: pickedGame,                                          // the game you clicked "Rate this game" on
    stars: Number(document.getElementById("stars").value),    // input values are text so Number turns "4" into 4
    review: document.getElementById("review").value.trim(),   // trim removes extra spaces at the start and end
  };

  // valid starts true and any failed check switches it to false
  let valid = true;
  // no game picked yet
  if (!rating.game) {
    document.getElementById("gameError").textContent = 'Click "Rate this game" on a game first.';
    valid = false;
  }
  // stars has to be 1 to 5
  if (rating.stars < 1 || rating.stars > 5) {
    document.getElementById("starsError").textContent = "Pick 1 to 5 stars.";
    valid = false;
  }
  // review can't be too long
  if (rating.review.length > 200) {
    document.getElementById("reviewError").textContent = "The review can be at most 200 characters.";
    valid = false;
  }
  // review can't have < or > because reviews get put in the page with innerHTML
  if (rating.review.includes("<") || rating.review.includes(">")) {
    document.getElementById("reviewError").textContent = "The review can't contain < or >.";
    valid = false;
  }
  // if anything failed we stop here and don't send anything
  if (!valid) {
    return;
  }

  // ok remembers if the server said yes, because the next .then only gets the data and not the response
  let ok = false;
  // sends the rating to our server as json
  fetch("/api/ratings", {
    method: "POST",                                     
    headers: { "Content-Type": "application/json" },    
    body: JSON.stringify(rating),                       
  })
    .then((response) => {
      ok = response.ok;        
      return response.json();  
    })
    .then((data) => {
      if (!ok) {
        showServerErrors(data);
        return;
      }
      document.getElementById("review").value = "";
      document.getElementById("ratingMessage").textContent = "Rating saved.";
      showRatings();
    })
    .catch(() => {
      document.getElementById("ratingMessage").textContent = "Could not reach the server.";
    });
}

// runs when you click "Delete" on a rating, id is the rating's mongodb id
// deletes it on our server (DELETE /api/ratings/:id), the id at the end of the url becomes req.params.id
function deleteRating(id) {
  fetch("/api/ratings/" + id, { method: "DELETE" })
    .then(() => {
      // say it worked and reload the list from the database
      document.getElementById("ratingMessage").textContent = "Rating deleted.";
      showRatings();
    })
    .catch(() => {
      // couldn't reach our server
      document.getElementById("ratingMessage").textContent = "Could not reach the server.";
    });
}

// ---------- Buttons ----------
// connects the buttons on the page to the functions above
// we pass the function name without () so the browser runs it later when the event happens
teamSelect.addEventListener("change", showRoster);                                    // picking a new team loads its roster
document.getElementById("rosterButton").addEventListener("click", showRoster);         // Roster button
document.getElementById("scheduleButton").addEventListener("click", showSchedule);     // Schedule button
document.getElementById("gamesButton").addEventListener("click", showGames);           // Show button for scores
document.getElementById("rateButton").addEventListener("click", saveRating);           // Save rating button

// ---------- When the page opens ----------
// loads everything once so the page isn't empty: the first team's roster, today's games, and saved ratings
showRoster();
showGames();
showRatings();