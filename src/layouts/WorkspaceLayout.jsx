import { useState } from 'react'
import { Menu } from 'lucide-react'
import { Outlet } from 'react-router-dom'
import Sidebar from '../components/Sidebar'

export default function WorkspaceLayout({ role }) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="min-h-dvh overflow-x-clip bg-[#F8FAFD]">
      <Sidebar
        role={role}
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onToggleCollapse={() => setCollapsed((value) => !value)}
        onClose={() => setMobileOpen(false)}
      />

      <header className="fixed inset-x-0 top-0 z-30 flex h-14 items-center gap-3 border-b border-slate-200 bg-white/95 px-3 shadow-sm backdrop-blur lg:hidden">
        <button type="button" onClick={() => setMobileOpen(true)} aria-label="Open navigation menu" className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100"><Menu size={21} /></button>
        <span className="text-sm font-bold text-[#17243B]">Project Management</span>
      </header>

      <main className={`min-h-dvh min-w-0 px-3 pb-5 pt-[4.5rem] transition-[margin] duration-200 sm:px-5 lg:pb-7 lg:pt-6 ${collapsed ? 'lg:ml-[76px]' : 'lg:ml-[270px]'}`}>
        <Outlet />
      </main>
    </div>
  )
}
