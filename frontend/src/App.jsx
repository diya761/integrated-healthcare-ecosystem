import { useState } from 'react'
import { BrowserRouter, Outlet, Route, Router } from 'react-router-dom'
import './App.css'
import LoginPage from './pages/LoginPage'
import AuthInitializer from './components/auth/AuthInitializer'

function App() {

  return <Outlet />;
  
}

export default App
