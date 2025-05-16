import { Outlet } from '@tanstack/react-router'
import { userStore } from './lib/store'
import { auth } from './config/firebase'

function Layout() {
  const logout = userStore((state) => state.logout)
  const handleLogout = async () => {
    try {
      logout()
      await auth.signOut()
      window.location.href = '/';
    } catch (error) {
      console.log(error)
    }
  }
  return (
    <div className="w-full min-h-screen flex flex-col justify-between text-white px-4">
      <header className="h-20 flex justify-between items-center py-2">
        <div>logo</div>
        <nav>
          <button className="cursor-pointer rounded-full border border-white hover:bg-white hover:text-black px-4 py-2" onClick={handleLogout}>
            Log Out
          </button>
        </nav>
      </header>
      <main className="h-[calc(100vh-5rem-2.5rem)]">
        <Outlet />
      </main>
      <footer className="box-border h-10 text-center "> <span >GALLERY 2025</span></footer>
    </div>
  )
}

export default Layout
