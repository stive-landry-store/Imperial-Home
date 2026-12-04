import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { HelmetProvider } from 'react-helmet-async'
import { AuthProvider } from './hooks/useAuth'
import { ThemeProvider } from './hooks/useTheme'
import { SeasonProvider } from './hooks/useSeason'
import { AppRouter } from './app/router'
import { BrandIntro } from './components/brand/BrandIntro'
import { LanguageDock } from './components/layout/LanguageDock'
import { LiveDataSync } from './components/LiveDataSync'
import { AppLock } from './components/AppLock'
import { OfflineCache } from './components/OfflineCache'
import { ReferralTracker } from './components/ReferralTracker'
import { OfflinePrefetch } from './components/OfflinePrefetch'
import { TypingState } from './components/TypingState'
import { ViewportVars } from './components/ViewportVars'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 15_000, retry: 1, refetchOnWindowFocus: true, refetchOnReconnect: true },
  },
})

export default function App() {
  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <SeasonProvider>
            <AuthProvider>
              <AppLock />
              <OfflineCache />
              <ReferralTracker />
              <OfflinePrefetch />
              <TypingState />
              <ViewportVars />
              <LiveDataSync />
              <BrandIntro />
              <AppRouter />
              <LanguageDock />
            </AuthProvider>
          </SeasonProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </HelmetProvider>
  )
}
