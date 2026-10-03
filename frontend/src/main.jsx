import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { createBrowserRouter, createRoutesFromElements, Route, RouterProvider } from 'react-router-dom'
import LoginPage from './pages/LoginPage.jsx'
import RegisterUserPage from './pages/RegisterUserPage.jsx'
import RegisterHospitalPage from './pages/RegisterHospitalPage.jsx'
import { Provider } from 'react-redux'
import { store } from './store/store.js'

const router = createBrowserRouter(
  createRoutesFromElements(
  <Route>
    <Route path='/login' element={<LoginPage />} />
    <Route path='/register' element={<RegisterUserPage />} />
    <Route path='/register-hospital' element={<RegisterHospitalPage />} />
  </Route>
  )
)

createRoot(document.getElementById('root')).render(
  <Provider store={store}>
  <RouterProvider router={router}>
    <App />
  </RouterProvider>
  </Provider>
)
