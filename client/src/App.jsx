import React, { useContext } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'

import Home from './pages/Home'
import Result from './pages/Result'
import BuyCredit from './pages/BuyCredit'
import History from './pages/History'
import Verify from './pages/Verify'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Login from './components/Login'
import { AppContext } from './context/AppContext'

const Protected = ({ children }) => {
  const { token } = useContext(AppContext)
  return token ? children : <Navigate to='/' replace />
}

const App = () => {
  const { showLogin, theme } = useContext(AppContext)

  return (
    <div className='relative min-h-screen overflow-x-hidden'>
      {/* Background glow */}
      <div className='pointer-events-none absolute inset-x-0 top-0 -z-10 h-[600px] bg-[radial-gradient(ellipse_at_top,rgba(99,102,241,0.18),transparent_60%)] dark:bg-[radial-gradient(ellipse_at_top,rgba(99,102,241,0.25),transparent_60%)]' />
      <ToastContainer position='bottom-right' theme={theme} />
      <div className='mx-auto max-w-7xl px-4 sm:px-8 lg:px-12'>
        <Navbar />
        {showLogin && <Login />}
        <main className='min-h-[70vh]'>
          <Routes>
            <Route path='/' element={<Home />} />
            <Route path='/result' element={<Protected><Result /></Protected>} />
            <Route path='/history' element={<Protected><History /></Protected>} />
            <Route path='/buy' element={<BuyCredit />} />
            <Route path='/verify' element={<Verify />} />
            <Route path='*' element={<Navigate to='/' replace />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </div>
  )
}

export default App
