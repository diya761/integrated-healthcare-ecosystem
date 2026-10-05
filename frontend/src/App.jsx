import { useState } from 'react'
import { BrowserRouter, Outlet, Route, Router } from 'react-router-dom'
import './App.css'
import LoginPage from './pages/LoginPage'
import AuthInitializer from './components/auth/AuthInitializer'

function App() {

  return (
    <>
      <AuthInitializer>
        <main>
          <Outlet />
        </main>
      </AuthInitializer>
    </>
  )
}

export default App
