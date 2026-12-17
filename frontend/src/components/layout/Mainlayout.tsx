import { useRef } from "react"
import { Outlet } from "react-router"
import { Menu } from "lucide-react"
import Sidebar from "./Sidebar"

const MainLayout = () => {
  const sidebarRef = useRef<HTMLDialogElement>(null)

  const openSidebar = () => {
    sidebarRef.current?.showModal()
  }

  const closeSidebar = () => {
    sidebarRef.current?.close()
  }

  return (
    <div className="flex min-h-dvh bg-[#f5f7fb]">
      {/* Desktop sidebar */}
      <div className="sticky top-0 hidden h-dvh shrink-0 overflow-y-auto lg:block">
        <Sidebar />
      </div>

      {/* Mobile sidebar */}
      <dialog
        ref={sidebarRef}
        aria-label="Navigation menu"
        className="fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-fit border-none bg-white p-0 backdrop:bg-black/40"
      >
        <Sidebar onClose={closeSidebar} />
      </dialog>

      {/* Main content */}
      <div className="min-w-0 flex-1">
        {/* Mobile header */}
        <header className="flex items-center gap-4 border-b border-slate-200 bg-white px-4 py-4 lg:hidden">
          <button
            type="button"
            onClick={openSidebar}
            aria-label="Open menu"
            className="cursor-pointer rounded-lg p-2 text-slate-700 hover:bg-slate-100"
          >
            <Menu size={24} />
          </button>

          <h2 className="text-lg font-bold text-slate-900">
            Appointment Booking
          </h2>
        </header>

        {/* Page content */}
        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default MainLayout