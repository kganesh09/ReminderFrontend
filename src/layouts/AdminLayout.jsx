
import { Outlet } from 'react-router-dom'
import Sidebar from '../components/Sidebar'

export default function AdminLayout() {
  return (
    <div className="flex min-h-screen">
      <Sidebar role="SUPER_ADMIN" />

      <main className="flex-1 min-w-0 ml-[270px] p-4">
        <Outlet />
      </main>
    </div>
  )
}
