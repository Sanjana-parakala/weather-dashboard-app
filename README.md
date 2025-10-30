# Weather Dashboard App

## Aim

Provide a simple, secure, and responsive weather dashboard where users can register/login, search for a city’s weather, view recent searches, and visualize recent trends.

## Title

Real-Time Weather Dashboard (Node.js, Express, MongoDB, AngularJS 1.x)

## Description

This app is a full‑stack JavaScript project that exposes REST APIs (Express + MongoDB) and serves an AngularJS 1.x single‑page frontend. Users can search for a city and get the latest conditions plus a 15‑day history derived from Open‑Meteo APIs. Authenticated users have their searches saved to MongoDB and can view or delete their recent search history. JWT is used for stateless authentication, and Axios is used for server‑side HTTP calls to the external weather API.

- Backend: Express server with routes under `/api/users` and `/api/weather`
- Database: MongoDB via Mongoose models (`User`, `Search`)
- Auth: JWT Bearer tokens (`Authorization: Bearer <token>`)
- External Data: Open‑Meteo Geocoding and Forecast APIs
- Frontend: AngularJS 1.x app served from `client/` with Bootstrap and Chart.js

## Technologies Used

- Node.js, Express
- MongoDB, Mongoose
- JSON Web Tokens (jsonwebtoken)
- Axios (HTTP client)
- AngularJS 1.x, Angular Route
- Bootstrap, Chart.js
- dotenv, cors, morgan, body‑parser

## Commands Used (Setup and Run)

All commands assume macOS and zsh.

```sh
# 1) Install dependencies
npm install

# 2) Set environment variables (adjust values as needed)
# In zsh, you can export for the current shell session:
export MONGO_URI="mongodb://localhost:27017/weather_dashboard"
export JWT_SECRET="change_me"
export PORT=3000

# Optionally, create a .env file in the project root with the same variables.

# 3) Start the server (production mode)
npm start

# 4) Start the server with auto‑reload (development)
npm run dev
```

Once started, the app serves the AngularJS UI and the REST API on `http://localhost:$PORT` (default 3000).

## Single‑Sentence Step‑Wise Creation

1. Initialize a Node.js project and add Express, dotenv, and basic middlewares.
2. Configure MongoDB connection with Mongoose and define `User` and `Search` schemas.
3. Implement JWT auth with register and login endpoints under `/api/users`.
4. Add weather endpoints that call Open‑Meteo (geocoding + forecast) via Axios and normalize responses.
5. Persist authenticated searches to MongoDB and expose recent search history with delete support.
6. Serve an AngularJS 1.x SPA from `client/` with Bootstrap and Chart.js for UI and charts.
7. Wire CORS, logging, and JSON body parsing, and expose static assets for the frontend.
8. Add environment configuration via `.env` and document required variables.
9. Provide npm scripts for development (`dev`) and production (`start`).
10. Write README and .gitignore; verify endpoints with curl and browser.

## API Reference and Flow

Base URL: `http://localhost:3000`

Notes:

- Endpoints that save or read user data require a JWT token via `Authorization: Bearer <token>`.
- Replace `$TOKEN` below with the token returned from login/register.

### Auth APIs

1. Register a new user

# Weather Dashboard App

## Aim

Deliver a simple weather dashboard to register/login, search a city’s weather, and view recent searches.

## Title

Real-Time Weather Dashboard (Node.js, Express, MongoDB, AngularJS 1.x)

## Description

Express + MongoDB backend with AngularJS 1.x frontend. Searches fetch current conditions and ~15‑day trends from Open‑Meteo; logged‑in users’ searches are stored via JWT‑secured APIs.

## Technologies Used

Node.js, Express, MongoDB, Mongoose, JWT, Axios, AngularJS 1.x, Bootstrap, Chart.js, dotenv, cors, morgan, body‑parser

## Commands (Setup and Run)

```sh
npm install
export MONGO_URI="mongodb://localhost:27017/weather_dashboard"
export JWT_SECRET="change_me"; export PORT=3000
npm start   # or: npm run dev
```

App runs at http://localhost:$PORT (default 3000).

## Single‑Sentence Step‑Wise Creation

1. Init Express and middlewares → 2) Connect MongoDB + define `User`/`Search` → 3) Add JWT register/login → 4) Add Open‑Meteo search → 5) Save authorized searches + recent list/delete → 6) Serve AngularJS SPA.

## API Flow (Base: http://localhost:3000)

Auth uses `Authorization: Bearer <token>`; obtain token from register/login.

### Auth

- Register: POST `/api/users/register`

- Login: POST `/api/users/login`

### Weather

- Search: GET `/api/weather/search?city=London`

- Get recent searches: GET `/api/weather/recent`

- Delete search: DELETE `/api/weather/delete/:id`

## Conclusion

Compact end‑to‑end stack: JWT‑secured Express API + MongoDB persistence + AngularJS UI, with minimal endpoints (auth, search, history, delete) and fast local setup.
