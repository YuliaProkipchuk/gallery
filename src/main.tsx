import { StrictMode, useEffect } from 'react'
import ReactDOM from 'react-dom/client'
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
} from '@tanstack/react-router'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'

import './styles.css'
import { onAuthStateChanged } from 'firebase/auth'
import reportWebVitals from './reportWebVitals.ts'

import App from './App.tsx'
import { auth } from './config/firebase.ts'
import { userStore } from './lib/store.ts'
import Home from './pages/home.tsx'
import Layout from './layout.tsx'

const rootRoute = createRootRoute({
  // loader: async () => {
  //   console.log('kk')
  //   return new Promise((resolve, reject) => {
  //     const unsubscribe = auth.onAuthStateChanged((user) => {
  //       unsubscribe()

  //       if (user) {
  //         userStore.getState().setUser(user)
  //         resolve(user) // Доступ дозволено
  //       } else {
  //         reject(redirect({ to: '/' })) // Редірект, якщо неавторизований
  //       }
  //     })
  //   })
  // },
  component: () => {
    const setUser = userStore((state) => state.setUser)
    useEffect(() => {
      const unsubscribe = onAuthStateChanged(auth, (user) => {
        if (user) setUser(user)
      })
      return () => unsubscribe()
    }, [])

    return (
      <>
        <Outlet />
        <TanStackRouterDevtools />
      </>
    )
  },
})

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: App,
})
const layoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'home',
  component: Layout,
})
const homeRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: '/',
  component: Home,
})
const routeTree = rootRoute.addChildren([
  indexRoute,
  layoutRoute.addChildren([homeRoute]),
])

const router = createRouter({
  routeTree,
  context: {},
  defaultPreload: 'intent',
  scrollRestoration: true,
  defaultStructuralSharing: true,
  defaultPreloadStaleTime: 0,
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

const rootElement = document.getElementById('app')
if (rootElement && !rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement)
  root.render(
    <StrictMode>
      <RouterProvider router={router} />
    </StrictMode>,
  )
}

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals()
