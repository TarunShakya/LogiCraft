import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/layout/Layout'
import Overview from './pages/Overview'
import Login from '@/pages/Login'
import Register from '@/pages/Register'
import LiveTracking from '@/pages/LiveTracking'
import Shipments from '@/pages/Shipments'
import Vehicles from '@/pages/Vehicles'
import Drivers from '@/pages/Drivers'
import DispatchBoard from '@/pages/DispatchBoard'
import Warehouses from '@/pages/Warehouses'
import Analytics from '@/pages/Analytics'
import Settings from '@/pages/Settings'
function App(){
  const [darkMode,setDarkMode]=useState(false)
  useEffect(()=>{ if(darkMode) document.documentElement.classList.add('dark'); else document.documentElement.classList.remove('dark') },[darkMode])
  return (
    <BrowserRouter>
      <Routes>
        {/* Auth pages: no sidebar/header */}
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Register />} />

        {/* Everything else: inside your dashboard Layout */}
        <Route
          path="/*"
          element={
            <Layout darkMode={darkMode} setDarkMode={setDarkMode}>
              <Routes>
                <Route path="/overview" element={<Overview />} />
                   <Route path="/tracking" element={<LiveTracking />} />
                   <Route path="/shipments" element={<Shipments />} />
                   <Route path="/vehicles" element={<Vehicles />} />
                   <Route path="/drivers" element={<Drivers />} />
                   <Route path="/dispatch" element={<DispatchBoard />} />
                   <Route path="/warehouses" element={<Warehouses />}/>
                   <Route path="/analytics" element={<Analytics />} />
                   <Route path="/settings" element={<Settings />} />
              </Routes>
            </Layout>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}
export default App