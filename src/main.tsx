import { StrictMode, useEffect } from 'react'
import ReactDOM from 'react-dom/client'
import {
  Outlet,
  RouterProvider,
  createRootRouteWithContext,
  createRoute,
  createRouter,
  redirect,
  stripSearchParams,
} from '@tanstack/react-router'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

import './styles.css'
import { onAuthStateChanged } from 'firebase/auth'
import reportWebVitals from './reportWebVitals.ts'

import App from './App.tsx'
import { auth } from './config/firebase.ts'
import { authStore } from './lib/stores/userStore.ts'
import Home from './pages/home.tsx'
import Layout from './layout.tsx'
import { loadInitialData } from './utils/loadInitialData.ts'

interface RouterContext {
  auth: {
    user: any | null
    isLoading: boolean
  }
}

type SearchParams = {
  sort: string
  collection?: string
}
const defaultValues: SearchParams = {
  sort: '',
  collection: 'All',
}
const queryClient = new QueryClient()

const rootRoute = createRootRouteWithContext<RouterContext>()({
  component: () => (
    <>
      <Outlet />
      <TanStackRouterDevtools />
    </>
  ),
})

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: App,
  beforeLoad: ({ context }) => {
    if (context.auth.user && !context.auth.isLoading) {
      throw redirect({ to: '/home' })
    }
  },
})

const layoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'home',
  component: Layout,
  beforeLoad({ context }) {
    if (!context.auth.user && !context.auth.isLoading) {
      throw redirect({ to: '/' })
    }
  },
})

const homeRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: '/',
  validateSearch: (search: Record<string, string>): SearchParams => {
    return {
      sort: search.sort || '',
    }
  },
  search: {
    middlewares: [stripSearchParams(defaultValues)],
  },
  component: Home,
  loader: async ({ context }) => {
    if (!context.auth.user) {
      return null
    }
    return await loadInitialData()
  },
})

const routeTree = rootRoute.addChildren([
  indexRoute,
  layoutRoute.addChildren([homeRoute]),
])

const router = createRouter({
  routeTree,
  context: {
    auth: {
      user: null,
      isLoading: true,
    },
  },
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

const InnerApp = () => {
  const user = authStore((state) => state.user)
  const isLoading = authStore((state) => state.isLoading)

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="loader"></div>
      </div>
    )
  }
  return (
    <RouterProvider
      router={router}
      context={{
        auth: {
          user,
          isLoading,
        },
      }}
    />
  )
}

const AppWithAuth = () => {
  const setUser = authStore((state) => state.setUser)
  const setLoading = authStore((state) => state.setLoading)

  useEffect(() => {
    setLoading(true)

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUser(user)
      } else {
        setUser(null)
      }

      setLoading(false)
    })

    return () => {
      unsubscribe()
    }
  }, [])

  return <InnerApp />
}

const rootElement = document.getElementById('app')
if (rootElement && !rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement)
  root.render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <AppWithAuth />
      </QueryClientProvider>
    </StrictMode>,
  )
}

reportWebVitals()
