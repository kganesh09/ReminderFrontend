import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  UserRound,
  CalendarDays,
  LogOut,
  Bell,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const menus = {
  SUPER_ADMIN: [
    { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Clients', path: '/admin/clients', icon: Users },
    { name: 'Employees', path: '/admin/employees', icon: UserRound },
    { name: 'Calendar', path: '/admin/calendar', icon: CalendarDays },
  ],
  EMPLOYEE: [
    { name: 'Dashboard', path: '/employee/dashboard', icon: LayoutDashboard },
    { name: 'Clients', path: '/employee/clients', icon: Users },
    { name: 'Calendar', path: '/employee/calendar', icon: CalendarDays },
  ],
  CLIENT: [
    { name: 'Dashboard', path: '/client/dashboard', icon: LayoutDashboard },
    { name: 'Calendar', path: '/client/calendar', icon: CalendarDays },
  ],
}

export default function Sidebar({ role, collapsed, mobileOpen, onToggleCollapse, onClose }) {
  const { user, logout } = useAuth()
  const menu = menus[role] || menus.CLIENT
  const roleLabel = role === 'SUPER_ADMIN' ? 'Super Admin' : role === 'EMPLOYEE' ? 'Employee' : 'Client'
  const isCollapsed = collapsed && !mobileOpen

  return (
    <>
      {mobileOpen && <button type="button" aria-label="Close navigation menu" onClick={onClose} className="fixed inset-0 z-40 bg-slate-950/45 backdrop-blur-[2px] lg:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-[270px] flex-col border-r border-[#EDF0F5] bg-white shadow-2xl shadow-slate-900/10 transition-all duration-200 lg:shadow-none ${collapsed ? 'lg:w-[76px]' : 'lg:w-[270px]'} ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className={`flex h-[72px] shrink-0 items-center border-b border-slate-100 ${isCollapsed ? 'justify-center px-3' : 'justify-between px-5'}`}>
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#DDF2FC]"><Bell size={21} className="text-[#168DBB]" /></div>
            {!isCollapsed && <div className="min-w-0"><h2 className="truncate text-base font-bold text-[#17243B]">Project</h2><p className="truncate text-[10px] tracking-wide text-gray-400">Management System</p></div>}
          </div>
          <button type="button" onClick={onClose} aria-label="Close navigation menu" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"><X size={19} /></button>
          <button type="button" onClick={onToggleCollapse} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} className={`hidden rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-[#283B7C] lg:inline-flex ${isCollapsed ? 'absolute -right-3 top-5 z-10 border border-slate-200 bg-white shadow-sm' : ''}`}>
            {isCollapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
          </button>
        </div>

        <div className={`min-h-0 flex-1 overflow-y-auto pt-5 ${isCollapsed ? 'px-2' : 'px-3'}`}>
          {!isCollapsed && <p className="mb-3 px-2 text-[11px] font-bold uppercase tracking-wider text-gray-400">Main Menu</p>}
          <nav aria-label="Main navigation" className="space-y-1.5">
            {menu.map(({ name, path, icon: Icon }) => (
              <NavLink key={path} to={path} title={isCollapsed ? name : undefined} onClick={onClose} className={({ isActive }) => `group flex min-h-11 items-center rounded-xl text-sm font-semibold transition-all duration-200 ${isCollapsed ? 'justify-center px-2' : 'gap-3 px-3'} ${isActive ? 'bg-[#E5E5EF] text-[#263B78]' : 'text-[#333B49] hover:bg-[#F3F5F9]'}`}>
                {({ isActive }) => <>
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${isActive ? 'bg-[#283B7C] text-white shadow-sm' : 'bg-[#F5F6F8] text-gray-600 group-hover:bg-white'}`}><Icon size={18} /></span>
                  <span className={isCollapsed ? 'sr-only' : 'truncate'}>{name}</span>
                </>}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className={`shrink-0 border-t border-[#EDF0F5] ${isCollapsed ? 'p-2' : 'p-4'}`}>
          <div className={`mb-3 flex items-center ${isCollapsed ? 'justify-center' : 'gap-3 px-1'}`} title={isCollapsed ? `${user?.name || 'User'} - ${roleLabel}` : undefined}>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#32679E] font-semibold text-white">{user?.name?.charAt(0)?.toUpperCase() || 'U'}</div>
            {!isCollapsed && <div className="min-w-0"><p className="truncate text-sm font-semibold text-[#17243B]">{user?.name || 'User'}</p><p className="mt-0.5 truncate text-xs text-gray-400">{roleLabel}</p></div>}
          </div>
          <button type="button" onClick={logout} title={isCollapsed ? 'Logout' : undefined} className={`flex min-h-10 w-full items-center rounded-xl text-sm font-semibold text-red-500 transition-colors hover:bg-red-50 ${isCollapsed ? 'justify-center px-2' : 'gap-3 px-3 py-2.5'}`}>
            <LogOut size={18} /><span className={isCollapsed ? 'sr-only' : ''}>Logout</span>
          </button>
        </div>
      </aside>
    </>
  )
}
