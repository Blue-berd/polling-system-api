# Polling System API

A JSON API for creating polls, managing options, and recording votes. It uses
Node.js, Express, and SQLite. No account or authentication is required, matching
the assignment brief.

## Run locally

Requires Node.js 18+.

```sh
npm install
npm start
```

The API listens at `http://localhost:8000`. Set `PORT` to change the port.
SQLite creates `data/polls.sqlite` on first run; keep the `data` directory
writable. Use `npm run dev` to restart when code changes.

## Folder structure

```text
src/
  controllers/  Request validation, status codes, JSON responses
  models/       SQLite connection, schema, and queries
  routes/       HTTP route definitions
  services/     Poll rules and response shaping
  server.js     Express application and startup
data/           Runtime SQLite database (ignored by Git)
```

## API routes

All successful resource responses use a `data` wrapper; errors use
`{ "error": "..." }`. IDs are positive integers.

| Method   | Path                            | Body                                | Behavior                                                        |
| -------- | ------------------------------- | ----------------------------------- | --------------------------------------------------------------- |
| `POST`   | `/questions/create`             | `{ "title": "Favorite language?" }` | Create a question with no options.                              |
| `POST`   | `/questions/:id/options/create` | `{ "text": "JavaScript" }`          | Add an option and return the updated question.                  |
| `GET`    | `/questions/:id`                | —                                   | Return a question and options with dynamic `link_to_vote` URLs. |
| `GET`    | `/questions`                    | —                                   | List questions with option and vote totals.                     |
| `POST`   | `/options/:id/add_vote`         | —                                   | Increment one option's vote count atomically.                   |
| `DELETE` | `/questions/:id/delete`         | —                                   | Delete only when the question has no votes.                     |
| `DELETE` | `/options/:id/delete`           | —                                   | Delete only when the option has no votes.                       |
| `GET`    | `/health`                       | —                                   | Health check.                                                   |

Example:

```sh
curl -X POST http://localhost:8000/questions/create \
  -H 'Content-Type: application/json' -d '{"title":"Favorite language?"}'
curl -X POST http://localhost:8000/questions/1/options/create \
  -H 'Content-Type: application/json' -d '{"text":"JavaScript"}'
curl -X POST http://localhost:8000/options/1/add_vote
curl http://localhost:8000/questions/1
```

Question options include absolute vote links, for example
`http://localhost:8000/options/1/add_vote`. Set `API_ORIGIN` when deployed
behind a public hostname. Votes are open and repeatable by design because user
identity is outside this assignment's scope. Deleting a voted question or option
returns `409 Conflict`.

## Data model

`questions` stores title and creation time. `options` stores parent ID, display
text, and vote total. SQLite foreign keys cascade with question deletion, while
API-level checks preserve voted records.
