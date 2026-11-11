import { Search, Bell, Menu, Sun, Moon } from 'lucide-react'
export default function Header({ setSidebarOpen, darkMode, setDarkMode }) {
  return (
    <header className="h-[64px] min-h-[64px] w-full bg-white dark:bg-[#1E293B] border-b border-[#E2E8F0] dark:border-[#334155] flex items-center justify-between px-3 sm:px-4 lg:px-6 shrink-0 sticky top-0 z-30">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button className="lg:hidden p-2 -ml-2 shrink-0" onClick={() => setSidebarOpen(true)}><Menu className="w-5 h-5 text-[#0F172A] dark:text-white" /></button>
        <div className="hidden lg:flex items-center gap-2 bg-[#F1F5F9] dark:bg-[#0F172A] rounded-full px-4 py-2 w-[280px] border border-transparent dark:border-[#334155]">
          <Search className="w-4 h-4 text-[#94A3B8] shrink-0" />
          <input placeholder="Search anything..." className="bg-transparent outline-none text-sm w-full text-[#0F172A] dark:text-white placeholder:text-[#94A3B8]" />
        </div>
      </div>
      <div className="flex items-center gap-1 sm:gap-3 shrink-0">
        <button className="relative p-2"><Bell className="w-5 h-5 text-[#64748B] dark:text-[#94A3B8]" /><span className="absolute top-0 right-0 w-4 h-4 bg-[#EF4444] text-white text-[10px] rounded-full flex items-center justify-center font-bold">3</span></button>
        <button onClick={() => setDarkMode(!darkMode)} className="p-2 rounded-full bg-[#F1F5F9] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#334155] transition">{darkMode ? <Sun className="w-5 h-5 text-[#F59E0B]" /> : <Moon className="w-5 h-5 text-[#64748B]" />}</button>
        <div className="flex items-center gap-2 pl-1 sm:pl-2 border-l border-[#E2E8F0] dark:border-[#334155]">
          <img src="https://i.pravatar.cc/32?img=12" className="w-8 h-8 rounded-full" alt="avatar" />
          <div className="hidden sm:block leading-tight"><div className="text-xs font-medium text-[#0F172A] dark:text-white whitespace-nowrap">Tarun Shakya</div><div className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">Admin</div></div>
        </div>
      </div>
    </header>
  )
}
