import Sidebar from './Sidebar'
import LogiAssistant from "../LogiAssistant";
import Header from './Header'
import { useState } from 'react'
export default function Layout({ children, darkMode, setDarkMode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  return (
    <div className="w-full min-h-screen bg-[#F1F8FF] dark:bg-[#0F172A] overflow-x-hidden">
      <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} />
      <div className="flex flex-col min-h-screen w-full lg:pl-[240px] transition-all duration-200">
        <Header setSidebarOpen={setSidebarOpen} darkMode={darkMode} setDarkMode={setDarkMode} />
        <main className="flex-1 w-full max-w-full p-3 sm:p-4 lg:p-6 overflow-x-hidden">
          {children}
        </main>
        <footer className="w-full px-4 sm:px-6 py-3 text-[11px] sm:text-xs flex flex-col sm:flex-row justify-between gap-1 sm:gap-2 border-t bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155] text-[#64748B] dark:text-[#94A3B8]">
          <span><b className="text-[#0F172A] dark:text-white">LogiCraft</b> © 2026</span>
          <span className="flex gap-3 sm:gap-4"><span>Privacy</span><span>Terms</span><span>Help</span></span>
        </footer>
      </div>
      <LogiAssistant />
    </div>
  )
}
