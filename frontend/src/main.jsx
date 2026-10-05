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
import AuthInitializer from './components/auth/AuthInitializer.jsx'
import Dashboard from './pages/Dashboard.jsx'
import ProtectedRoute from './components/auth/ProtectedRoute.jsx'

const router = createBrowserRouter(
  createRoutesFromElements(
    <Route path='/' element={<App />}>
      <Route path='/login' element={<LoginPage />} />
      <Route path='/register' element={<RegisterUserPage />} />
      <Route path='/register-hospital' element={<RegisterHospitalPage />} />
      <Route path='' element={<ProtectedRoute />}>
        <Route path='/dashboard' element={<Dashboard />} />
      </Route>
    </Route>

  )
)

createRoot(document.getElementById('root')).render(
  <Provider store={store}>
    <RouterProvider router={router} />
  </Provider>
)
