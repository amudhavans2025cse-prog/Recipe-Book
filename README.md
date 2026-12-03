# RecipeBook — Smart Recipe Management System

Full-stack project cleanly organized into separate `frontend/` and `backend/` folders, connected to **MongoDB** database **`Recipe_Book`**.

## Project Structure

```text
Recipe Book/
├── backend/                 # Node.js + Express + Mongoose REST API
│   ├── config/db.js         # Connects to MongoDB ('Recipe_Book') & seeds sample data
│   ├── models/              # Mongoose schemas (User, Recipe)
│   ├── data/seedRecipes.js  # Initial 10 sample recipes
│   ├── middleware/auth.js   # JWT Bearer authentication
│   ├── routes/              # authRoutes, recipeRoutes, favoriteRoutes, aiRoutes
│   ├── .env                 # MONGODB_URI=mongodb://127.0.0.1:27017/Recipe_Book
│   ├── server.js            # Express server entry point (port 5000)
│   └── package.json
│
└── frontend/                # React + Vite + Tailwind CSS SaaS Dashboard
    ├── public/images/       # Local food photography assets
    ├── src/
    │   ├── api/client.js    # Backend REST client with LocalStorage fallback
    │   ├── components/      # Navbar, Sidebar, RecipeCard, SearchBar, CategoryFilter, AIAssistant
    │   ├── context/         # AuthContext, RecipeContext
    │   ├── data/recipes.js  # Offline sample recipe fallback
    │   ├── pages/           # Login, Register, Dashboard, AddRecipe, RecipeDetails, Favorites, Categories, Settings
    │   └── utils/           # LocalStorage utilities
    ├── vite.config.js       # Proxies /api requests to backend (http://localhost:5000)
    └── package.json
```

## Running Locally

### 1. Ensure MongoDB is Running
MongoDB connects to `mongodb://127.0.0.1:27017/Recipe_Book` (configured in `backend/.env`).

### 2. Start the Backend (`backend/`)
```bash
cd backend
npm install
npm run dev
```
The API server starts on `http://localhost:5000` (health check: `GET /api/health`).

### 3. Start the Frontend (`frontend/`)
```bash
cd frontend
npm install
npm run dev
```
Open the Vite URL shown in the terminal (e.g. `http://localhost:5174`).

- **Demo Account:** `chef@recipebook.app` / `password123`
