# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ["./tsconfig.node.json", "./tsconfig.app.json"],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
]);
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from "eslint-plugin-react-x";
import reactDom from "eslint-plugin-react-dom";

export default defineConfig([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs["recommended-typescript"],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ["./tsconfig.node.json", "./tsconfig.app.json"],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
]);
```

# Get Started

## Install Dependencies

### Flask setup

```shell
cd backend
pipenv install
```

### React Setup

```shell
cd frontend # or cd ../frontend if you're in the backend folder
npm install
```

## Database

### PostgreSQL

Used as a database for authentication

How to use PostgreSQL

1. Install PostgreSQL from [here](https://www.postgresql.org/download/).

2. Learn how to get started in PostgreSQL [here](https://www.w3schools.com/postgresql/postgresql_install.php).

3. After getting started, create a database to handle user authentication:

```sql
CREATE DATABASE alumni_connect; --or any name you want
```

4. In the backend folder, create a .env file to access your own database in Flask and secret keys

```
DB_HOST=localhost       //default host
DB_PORT=5432        //default port
DB_NAME=mydatabase        //change to your own database name
DB_USERNAME=posrgres        //your postgresql username (postgres by default)
DB_PASSWORD=password        //your posrgresql password
SECRET_KEY=secret_key         //create your own secret key
JWT_SECRET_KEY=jwt_secret_key         //create your own secret key
```

5. With the .env setup done, go to app.py and there should be a commented out line of code:

```py
# with app.app_context():   # comment out again after running once
#    create_tables('database.sql') # comment out again after running once
```

6. Remove the "#" or copy and replace with code below and run backend

```py
with app.app_context():   # comment out again after running once to not drop database tables
  create_tables('database.sql') # comment out again after running once to not drop database tables
```

```shell
# Run Backend Server
cd backend # if not in backend already
pipenv shell
flask run

# or this

npm run api # when in the frontend folder for a quick start
# Read Frontend-Backend Connection to see how this works
```

###

7. After running the backend server, run the Frontend React app:

```shell
  cd frontend # or cd ../frontend if you're in the backend folder
  npm run dev
```

## Frontend-Backend Connection

Added server proxy for ease of fetching

```ts
//vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // added this v
  server: {
    proxy: {
      "/api": "http://localhost:5000", //calls server host as /api
    },
  },
});
```

Easier access for running backend server

```json
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "lint": "eslint .",
    "preview": "vite preview",
    "api": "cd ../backend && pipenv run flask run --no-debugger" //added this
  },
```

Run this on frontend folder

```shell
npm run api
```

# Signup Plugins Used

Install these in frontend folder with

```shell
cd frontend
```

These should be included when installing packages with

```shell
npm install
```

### database reset command

8. When you need to reset your database use flask init-db (while in pipenv shell) to drop the existing tables and create new ones (useful if there are major changes in the schema)
   steps: 1. cd backend 2. pipenv shell 3. flask init-db

### But in case it isn't

## React-Router-Dom

- Used to create routes

Install with...

```shell
npm install react-router-dom
```

- Learn more about React Router [Here](https://reactrouter.com/home)

## Motion

- Used to make animations

Install with...

```shell
npm install motion
```

- Learn more about Motion [Here](https://motion.dev/docs/react)

## TailwindCSS

- Used for styling rather than normal CSS

Install with...

```shell
npm install tailwindcss @tailwindcss/vite
```

- Learn more about how to use in your app [Here](https://tailwindcss.com/docs/installation/using-vite)
