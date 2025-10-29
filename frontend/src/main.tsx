import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import Account from './Account_Manage.tsx'
import { createBrowserRouter, RouterProvider } from "react-router"

const router = createBrowserRouter([
  { path: "/", element: <App /> },
  { path: "/account/:mode", element: <Account /> },
]);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
