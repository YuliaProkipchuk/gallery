import { Outlet, useNavigate } from '@tanstack/react-router'
import { Toaster } from 'sonner'
import { authStore } from './lib/userStore'
import { auth } from './config/firebase'
import NewPhotoForm from './components/NewPhotoForm'

function Layout() {
  const logout = authStore((state) => state.logout)
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      logout()
      await auth.signOut()
      navigate({ to: '/' })
    } catch (error) {
      console.log(error)
    }
  }
  return (
    <>
      {/* <div className="w-full min-h-screen flex flex-col justify-between text-white px-4"> */}
      <header className="h-20 flex justify-between items-center py-2">
        <div>
          <img
            src="/logo.svg"
            alt="Gallery logo"
            className="w-[40px] h-[40px]"
          />
        </div>
        <nav className="flex gap-6">
          <NewPhotoForm>
            <div className="cursor-pointer tracking-[5px] font-semibold hover:text-blue-100">
              NEW
            </div>
          </NewPhotoForm>
          <button
            className="cursor-pointer rounded-full border border-white hover:bg-white hover:text-black px-4 py-1 bg-transition"
            onClick={handleLogout}
          >
            Log Out
          </button>
        </nav>
      </header>
      <main className="flex-grow">
        <Toaster/>
        <Outlet />
      </main>
      <footer className="box-border h-10 text-center">
        {' '}
        <span>GALLERY 2025</span>
      </footer>
      {/* </div> */}
    </>
  )
}

export default Layout
