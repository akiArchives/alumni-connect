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
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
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
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

## Run Backend
Run this in terminal to run backend
```shell
cd frontend # if not already in frontend
npm run api

# or 

cd backend 
pipenv shell
flask run
```
Added server proxy 
```ts
//vite.config.ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(),],
   // added this v
  server: {
    proxy: {
      '/api': 'http://localhost:5000',
    },
  },
})
```
Added script in package.json to run backend easier in terminal
```json
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "lint": "eslint .",
    "preview": "vite preview",
    "api": "cd ../backend && pipenv run flask run --no-debugger" //added this
  },
```



## Signup Plugins Used
Install these in frontend folder with 
```shell
cd frontend
```
These should be included when installing packages with
```shell
npm install
```
But in case it isn't

### React-Router-Dom

- Used to create routes

Install with...
```shell
npm install react-router-dom
```
- Learn more about React Router [Here](https://reactrouter.com/home)

### Motion

- Used to make animations

Install with...
```shell
npm install motion
```
- Learn more about Motion [Here](https://motion.dev/docs/react)

### TailwindCSS

- Used for styling rather than normal CSS

Install with...
```shell
npm install tailwindcss @tailwindcss/vite
```
- Learn more about how to use in your app [Here](https://tailwindcss.com/docs/installation/using-vite)



## Database

### Context
Context is used as an auth provider to handle authentication globally

Found in [Auth/auth_lib/context/auth_context.tsx](src\Auth\auth_lib\context\auth_context.tsx)

### PostgreSQL
Used as a database for authentication

Learn how to create a PostgreSQL database [here](https://www.w3schools.com/postgresql/postgresql_install.php)

Create a .env file with
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=mydatabase
DB_USERNAME=username
DB_PASSWORD=password
SECRET_KEY=secret_key
JWT_SECRET_KEY=secret_key
```
To access your own database
