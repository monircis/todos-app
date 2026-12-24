# Todo App

A simple todo list web app built with **Node.js**, **Express** and **MongoDB**. Users sign in with their **Google account** (OAuth 2.0), and each user sees only their own todos.

## Features

- Sign in with Google (OAuth 2.0 authorization code flow, with a `state` check against CSRF)
- Add, edit, complete and delete todos
- Put todos in categories: Personal, Work, Shopping, Health, Other
- Filter by status (All / Active / Done) and by category
- Sessions are stored in MongoDB, so users stay logged in after a server restart (cookie lasts 1 day)

## Tech stack

| Part      | Technology                                  |
| --------- | ------------------------------------------- |
| Server    | Node.js, Express 5                          |
| Database  | MongoDB with Mongoose                       |
| Sessions  | express-session + connect-mongo             |
| Login     | Google OAuth 2.0 / OpenID Connect           |
| Front end | Plain HTML, CSS and JavaScript (no framework) |

## Requirements

- [Node.js](https://nodejs.org/) **20.6 or newer** (the scripts use the built-in `--env-file` flag)
- [MongoDB](https://www.mongodb.com/), running locally or in MongoDB Atlas
- A Google Cloud project with an OAuth client ID

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Create a Google OAuth client

1. Open the [Google Cloud Console](https://console.cloud.google.com/) and create (or pick) a project.
2. Go to **APIs & Services → OAuth consent screen** and set it up.
3. Go to **APIs & Services → Credentials → Create credentials → OAuth client ID**.
4. Choose **Web application**.
5. Under **Authorized redirect URIs**, add exactly:

   ```
   http://localhost:3000/auth/google/callback
   ```

   If you use a different `PORT`, change `3000` to match.
6. Copy the **Client ID** and **Client secret**.

### 3. Create a `.env` file

Create a file named `.env` in the project root:

```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/todo-app
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
SESSION_SECRET=change-me-to-a-long-random-string
```

| Variable               | Description                                         |
| ---------------------- | --------------------------------------------------- |
| `PORT`                 | Port the server listens on (default `3000`)         |
| `MONGODB_URI`          | MongoDB connection string                           |
| `GOOGLE_CLIENT_ID`     | OAuth client ID from Google Cloud Console           |
| `GOOGLE_CLIENT_SECRET` | OAuth client secret from Google Cloud Console       |
| `SESSION_SECRET`       | Long random string used to sign the session cookie  |

You can generate a session secret with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

> `.env` is listed in `.gitignore`. Never commit it.

### 4. Run the app

```bash
npm start      # normal start
npm run dev    # restarts automatically when files change
```

Open <http://localhost:3000> and sign in with Google.

## Project structure

```
todo-app/
├── index.js                 # App entry: middleware, routes, DB connect, server start
├── config/
│   ├── db.js                # MongoDB connection
│   └── session.js           # Session setup (stored in MongoDB)
├── controllers/
│   ├── authController.js    # Google OAuth login, /me, logout
│   ├── pageController.js    # Serves the login and todo pages
│   └── todoController.js    # Todo CRUD logic
├── middleware/
│   └── requireLogin.js      # Blocks requests from users who are not logged in
├── models/
│   ├── Todo.js              # Todo schema and the list of categories
│   └── User.js              # User schema (Google profile)
├── routes/
│   ├── authRoutes.js
│   ├── pageRoutes.js
│   └── todoRoutes.js
├── views/
│   ├── login.html           # Login page
│   └── todos.html           # Todo list page
└── public/
    ├── app.js               # Front-end logic
    └── style.css            # Styles
```

## Routes

### Pages and auth

| Method | Path                    | Description                                      |
| ------ | ----------------------- | ------------------------------------------------ |
| GET    | `/`                     | Todo page (redirects to `/login` if logged out)  |
| GET    | `/login`                | Login page                                       |
| GET    | `/auth/google`          | Starts Google login                              |
| GET    | `/auth/google/callback` | Google redirects here after login                |
| GET    | `/me`                   | Current user as JSON (login required)            |
| GET    | `/logout`               | Logs out and redirects to `/login`               |

### Todo API

All `/todos` routes need a logged-in user. Without one they return `401`.

| Method | Path                | Body (JSON)                              | Response                   |
| ------ | ------------------- | ---------------------------------------- | -------------------------- |
| GET    | `/todos`            | –                                        | Your todos                 |
| GET    | `/todos/categories` | –                                        | List of allowed categories |
| POST   | `/todos`            | `{ "title": "...", "category": "Work" }` | `201` + the new todo       |
| PUT    | `/todos/:id`        | Any of `title`, `completed`, `category`  | The updated todo           |
| DELETE | `/todos/:id`        | –                                        | `204 No Content`           |

`title` is required when creating a todo. `category` is optional and defaults to `Personal`. An unknown category returns `400`, and a todo that doesn't exist (or belongs to someone else) returns `404`.

## Customizing categories

The categories are defined in one place, [models/Todo.js](models/Todo.js):

```js
const CATEGORIES = ["Personal", "Work", "Shopping", "Health", "Other"];
```

Edit this list and restart the server. The page loads the categories from the API, so the dropdowns and filter buttons update on their own.

## How Google login works

1. `/auth/google` creates a random `state`, saves it in the session and redirects the user to Google.
2. The user signs in, and Google redirects back to `/auth/google/callback` with a `code` and the `state`.
3. The server checks that `state` matches, then exchanges the `code` for an access token.
4. It uses the token to fetch the user's Google profile.
5. It finds or creates the user in MongoDB.
6. It starts a fresh session with the user's ID, and the user is now logged in.
