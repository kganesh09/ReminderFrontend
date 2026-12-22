
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  LogOut,
  Bell,
  ChevronRight,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Sidebar({ role }) {
  const { user, logout } = useAuth()

  // Existing menus unchanged
  const adminMenu = [
    {
      name: 'Dashboard',
      path: '/admin/dashboard',
      icon: LayoutDashboard,
    },
    {
      name: 'Clients',
      path: '/admin/clients',
      icon: Users,
    },
    {
      name: 'Reminders',
      path: '/admin/reminders',
      icon: CalendarDays,
    },
  ]

  const clientMenu = [
    {
      name: 'Dashboard',
      path: '/client/dashboard',
      icon: LayoutDashboard,
    },
    {
      name: 'Reminders',
      path: '/client/reminders',
      icon: CalendarDays,
    },
  ]

  const menu = role === 'SUPER_ADMIN'
    ? adminMenu
    : clientMenu

  return (
    <aside className="fixed inset-y-0 left-0 z-30 w-[270px] h-screen bg-white border-r border-[#EDF0F5] flex flex-col">

      {/* LOGO */}
      <div className="h-[76px] flex items-center gap-3 px-7">

        <div className="w-10 h-10 rounded-xl bg-[#DDF2FC] flex items-center justify-center">
          <Bell size={22} className="text-[#168DBB]" />
        </div>

        <div>
          <h2 className="text-lg font-bold text-[#17243B]">
            ReminderPro
          </h2>

          <p className="text-[10px] text-gray-400 tracking-wide">
            Management System
          </p>
        </div>

      </div>

      {/* MENU */}
      <div className="px-3 pt-5">

        <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider px-2 mb-5">
          Main Menu
        </p>

        <nav className="space-y-2">

          {menu.map((item) => {
            const Icon = item.icon

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-[#E5E5EF] text-[#263B78]'
                      : 'text-[#333B49] hover:bg-[#F3F5F9]'
                  }`
                }
              >

                {({ isActive }) => (
                  <>
                    <div className="flex items-center gap-3">

                      <div className={`w-8 h-8 flex items-center justify-center rounded-lg ${
                        isActive
                          ? 'bg-[#283B7C] text-white'
                          : 'bg-[#F5F6F8] text-gray-600'
                      }`}>
                        <Icon size={18} />
                      </div>

                      {item.name}

                    </div>

                    {/* {item.name === 'Clients' && (
                      <ChevronRight size={17} className="text-gray-400" />
                    )} */}

                  </>
                )}

              </NavLink>
            )
          })}

        </nav>

      </div>

      {/* USER PROFILE & LOGOUT */}
      <div className="mt-auto p-5 border-t border-[#EDF0F5]">

        <div className="flex items-center gap-3 mb-5">

          <div className="w-10 h-10 rounded-full bg-[#32679E] text-white flex items-center justify-center font-semibold">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>

          <div className="min-w-0">
            <p className="font-semibold text-sm text-[#17243B] truncate">
              {user?.name || 'User'}
            </p>

            <p className="text-xs text-gray-400 mt-1">
              {role === 'SUPER_ADMIN' ? 'Super Admin' : 'Client'}
            </p>
          </div>

        </div>

        <button
          onClick={logout}
          className="flex items-center gap-3 text-red-500 text-sm font-semibold hover:bg-red-50 w-full p-3 rounded-xl transition-colors"
        >
          <LogOut size={18} />
          Logout
        </button>

      </div>

    </aside>
  )
}
