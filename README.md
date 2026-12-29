# Todo API

A REST API for managing todos and their categories, built with **Node.js**, **Express 5** and **MongoDB** (Mongoose). It includes interactive Swagger documentation and can be exported as a Postman collection.

> **Important:** The API has no authentication. Anyone who can reach the server can read and change all data. Add authentication before exposing it publicly.

## Contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Usage walkthrough](#usage-walkthrough)
- [API reference](#api-reference)
- [API documentation (Swagger)](#api-documentation-swagger)
- [Postman collection](#postman-collection)
- [Project structure](#project-structure)
- [How a request is processed](#how-a-request-is-processed)
- [Security](#security)
- [Known limitations](#known-limitations)
- [Troubleshooting](#troubleshooting)

## Features

- Create, list, update and delete todos
- Create, list, rename and delete categories
- Renaming a category also updates the todos that use it
- Categories that are in use can't be deleted
- Interactive API documentation with Swagger UI
- Security headers, CORS allowlist, rate limiting and request size limit
- Errors returned as JSON in one consistent format

## Tech stack

| Package              | Purpose                             |
| -------------------- | ----------------------------------- |
| `express`            | Web server and routing              |
| `mongoose`           | MongoDB models and queries          |
| `helmet`             | Security headers                    |
| `cors`               | Cross-origin access control         |
| `express-rate-limit` | Request limit per IP address        |
| `swagger-ui-express` | Serves the API documentation page   |

## Getting started

### Requirements

- [Node.js](https://nodejs.org/) **22 or newer** (required by `helmet`)
- [MongoDB](https://www.mongodb.com/), running locally or in MongoDB Atlas

### Installation

1. Install the dependencies from the project folder:

   ```bash
   npm install
   ```

2. Create your `.env` file from the example:

   ```bash
   cp example.env .env
   ```

3. Set the values in `.env`:

   | Variable       | Description                                                                           | Example                              |
   | -------------- | ------------------------------------------------------------------------------------- | ------------------------------------ |
   | `PORT`         | Port the server listens on (default `3000`)                                           | `3000`                               |
   | `MONGODB_URI`  | MongoDB connection string                                                             | `mongodb://127.0.0.1:27017/todo-app` |
   | `CORS_ORIGINS` | Websites allowed to call the API from a browser, separated by commas, no trailing `/` | `http://localhost:5173`              |

4. Make sure MongoDB is running, then start the server:

   ```bash
   npm start      # normal start
   npm run dev    # restarts automatically when files change
   ```

5. Open <http://localhost:3000/api-docs> to confirm that it works.

## Usage walkthrough

No categories are added automatically, so create one before using it in a todo. The commands below use Bash syntax. On Windows, use Git Bash, Swagger UI or Postman.

1. **Create the default category**, `Personal`:

   ```bash
   curl -X POST http://localhost:3000/categories -H "Content-Type: application/json" -d '{"name":"Personal"}'
   ```

2. **Create a todo** in that category. Use the category's name, not its id:

   ```bash
   curl -X POST http://localhost:3000/todos -H "Content-Type: application/json" -d '{"title":"Buy milk","category":"Personal"}'
   ```

3. **List all todos** and copy the `_id` of the new one:

   ```bash
   curl http://localhost:3000/todos
   ```

4. **Mark it as completed**, replacing `<id>`:

   ```bash
   curl -X PUT http://localhost:3000/todos/<id> -H "Content-Type: application/json" -d '{"completed":true}'
   ```

5. **Delete it**:

   ```bash
   curl -X DELETE http://localhost:3000/todos/<id>
   ```

## API reference

Base URL: `http://localhost:3000`

### Todos

| Method | Path         | Body (JSON)                                 | Success response     |
| ------ | ------------ | ------------------------------------------- | -------------------- |
| GET    | `/todos`     | –                                           | `200` + all todos    |
| POST   | `/todos`     | `{ "title": "...", "category": "Work" }`    | `201` + the new todo |
| PUT    | `/todos/:id` | Any of `title`, `completed`, `category`     | `200` + updated todo |
| DELETE | `/todos/:id` | –                                           | `204`, no content    |

- `title` is required when creating a todo.
- `category` is optional and defaults to `Personal`. If sent, it must match a saved category name exactly, including upper and lower case.

### Categories

| Method | Path              | Body (JSON)           | Success response           |
| ------ | ----------------- | --------------------- | -------------------------- |
| GET    | `/categories`     | –                     | `200` + all categories     |
| POST   | `/categories`     | `{ "name": "Study" }` | `201` + the new category   |
| PUT    | `/categories/:id` | `{ "name": "Study" }` | `200` + renamed category   |
| DELETE | `/categories/:id` | –                     | `204`, no content          |

- `name` is required and can have up to 50 characters.
- Names must be unique, ignoring upper and lower case (`Work` and `work` count as the same).
- The default category, `Personal`, can't be renamed or deleted.

### Errors

Errors use this format:

```json
{ "error": "Todo not found" }
```

| Status | Meaning                                                                                  |
| ------ | ---------------------------------------------------------------------------------------- |
| `400`  | Missing or invalid data, invalid JSON, or unknown category                               |
| `404`  | Unknown route, invalid id, or no item with that id                                       |
| `409`  | The category is in use and can't be deleted, or it is the default category               |
| `413`  | The JSON body is larger than 100 KB                                                      |
| `429`  | More than 100 requests in one minute                                                     |
| `500`  | Unexpected server error                                                                  |

## API documentation (Swagger)

With the server running, open <http://localhost:3000/api-docs> to read and try every endpoint. The documentation is written in [config/swagger.js](config/swagger.js); update that file whenever a route changes.

## Postman collection

The collection is generated from the Swagger definition. The server doesn't need to be running.

1. Export the definition to `openapi.json`:

   ```bash
   node -e "require('fs').writeFileSync('openapi.json', JSON.stringify(require('./config/swagger'), null, 2))"
   ```

2. Convert it to a Postman collection:

   ```bash
   npx -p openapi-to-postmanv2 openapi2postmanv2 -s openapi.json -o postman_collection.json -p
   ```

3. In Postman, click **Import** and choose `postman_collection.json`.
4. In the collection's **Variables** tab, change `baseUrl` from `/` to `http://localhost:3000` and save.

Run both commands again after changing `config/swagger.js`.

## Project structure

```
todo-app/
├── index.js                     # Entry point: middleware, routes, database, server start
├── package.json                 # Dependencies and npm scripts
├── example.env                  # Template for .env
├── config/
│   ├── db.js                    # MongoDB connection
│   └── swagger.js               # API description shown at /api-docs
├── controllers/
│   ├── categoryController.js    # Category request handling
│   └── todoController.js        # Todo request handling
├── helpers/
│   └── categoryHelper.js        # Category name checks used by the controllers
├── middleware/
│   ├── errorHandler.js          # JSON errors for unknown routes and failures
│   ├── security.js              # Security headers, CORS, rate limit, body size limit
│   └── validateId.js            # Returns 404 for an invalid id in the URL
├── models/
│   ├── Category.js              # Category schema and unique name index
│   └── Todo.js                  # Todo schema
└── routes/
    ├── index.js                 # Registers all routes and /api-docs
    ├── categoryRoutes.js        # /categories routes
    └── todoRoutes.js            # /todos routes
```

## How a request is processed

At startup, `index.js` connects to MongoDB first and only then starts listening. If the connection fails, the process exits with an error message.

Each request then goes through these steps:

1. **Security** (`middleware/security.js`): adds security headers, applies the CORS rules, checks the rate limit and reads the JSON body.
2. **Routing** (`routes/`): `routes/index.js` passes the request to the matching route file.
3. **Id check** (`middleware/validateId.js`): for `/:id` routes, rejects ids that aren't valid MongoDB ids.
4. **Controller** (`controllers/`): checks the input, using `helpers/` for category names, and runs the operation.
5. **Model** (`models/`): applies the schema and reads or writes MongoDB.
6. **Response**: the controller sends the result as JSON. Unknown routes and errors go to `middleware/errorHandler.js`.

### Adding a new resource

1. Create a schema in `models/`.
2. Create the request handlers in `controllers/`.
3. Create a route file in `routes/` and register it in `routes/index.js`.
4. Describe the endpoints in `config/swagger.js`.

## Security

| Protection             | What it does                                                                          | Where                                              |
| ---------------------- | ------------------------------------------------------------------------------------- | -------------------------------------------------- |
| Security headers       | Helmet sets protective HTTP headers and removes `X-Powered-By`                        | `middleware/security.js`                           |
| CORS allowlist         | Browsers only let the websites in `CORS_ORIGINS` read responses                       | `middleware/security.js`                           |
| Rate limiting          | 100 requests per minute for each IP address, then `429`                               | `middleware/security.js`                           |
| Request size limit     | Rejects JSON bodies larger than 100 KB with `413`                                     | `middleware/security.js`                           |
| Id validation          | Rejects invalid ids before they reach the database                                    | `middleware/validateId.js`                         |
| Input checks           | Category names must be text, which blocks MongoDB query objects; schemas check types  | `helpers/categoryHelper.js`, `models/`             |
| Safe error messages    | Unexpected errors are logged on the server; clients only see a general message        | `middleware/errorHandler.js`                       |
| Secrets outside code   | Connection details are kept in `.env`, which Git ignores                              | `.env`, `.gitignore`                               |

CORS only affects browsers. It doesn't stop tools such as curl or Postman, and it doesn't replace authentication.

## Known limitations

- There is no authentication or per-user data.
- `GET /todos` and `GET /categories` return everything, without pagination or filtering.
- Creating or renaming a category to a name that already exists is blocked, but returns a general `500` error.
- Rate limit counts are kept in memory, so they reset on restart and aren't shared between server instances.
- There are no automated tests.

## Troubleshooting

| Problem                                    | Solution                                                                                     |
| ------------------------------------------ | -------------------------------------------------------------------------------------------- |
| `Could not start the server` on startup    | Check that MongoDB is running and that `MONGODB_URI` is correct                              |
| `.env: not found` on startup               | Create `.env` from `example.env`                                                             |
| `EADDRINUSE` on startup                    | Another program is using the port; change `PORT` in `.env`                                   |
| `Unknown category` when creating a todo    | Create the category first and match its name exactly                                         |
| CORS error in the browser                  | Add the website's address to `CORS_ORIGINS`, without a trailing `/`, and restart the server  |
| Postman requests fail to connect           | Set the collection's `baseUrl` variable to `http://localhost:3000`                           |
