# NBA Tracker

Pick an NBA team to see its roster and schedule, click a player to see his stats, look up scores for any date, and rate games. Ratings are saved in MongoDB.

Group members: Wade Chiddick, Karlens Pierre

## How to run

1. Copy `env.example.js` to `env.js` and put your MongoDB Atlas connection string in it.
2. `npm install`
3. `npm start`
4. Open http://localhost:3000

## Files

| File | Layer | What it does |
|---|---|---|
| `public/index.html`, `public/style.css`, `public/app.js` | UI | The page. Team, player and score data come from ESPN. Ratings go through our API. |
| `server.js` | Start-up | Sets up Express, serves `public`, connects to MongoDB, starts the server. |
| `routes.js` | Routes | Maps each URL to a controller. |
| `controllers.js` | Controllers | Reads the request, calls the service, sends the response. |
| `dtos.js` | DTOs | Picks which fields come in and go out. |
| `services.js` | Services | Rules: server-side validation, "not found" check. |
| `data.js` | Data | Talks to MongoDB through Mongoose. |
| `models.js` | Models | The Rating schema. |
| `env.example.js` | Config | Template for `env.js` (which is not committed). |

## API

| Method | URL | Does |
|---|---|---|
| GET | `/api/ratings` | List all ratings |
| POST | `/api/ratings` | Add a rating `{ game, stars, review }` |
| DELETE | `/api/ratings/:id` | Delete a rating |

## Validation

- Browser (`saveRating` in `public/app.js`): a game must be picked, stars 1 to 5, review at most 200 characters and no `<` or `>`. Messages show under each input.
- Server (`checkRating` in `services.js`): the same rules, checked again. Errors come back as `400` with a message for each field, and the page shows them under the inputs.

## AI use

The server files (`server.js`, `routes.js`, `controllers.js`, `dtos.js`, `services.js`, `data.js`, `models.js`) and the changes to the ratings part of `public/app.js` (saving to the API instead of localStorage, plus validation) were written with help from Claude (Anthropic AI).
