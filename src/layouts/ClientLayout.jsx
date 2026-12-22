
import { Outlet } from 'react-router-dom'
import Sidebar from '../components/Sidebar'

export default function ClientLayout() {
  return (
    <div className="flex min-h-screen">
      <Sidebar role="CLIENT" />

      <main className="flex-1 min-w-0 ml-[270px] p-8">
        <Outlet />
      </main>
    </div>
  )
}
