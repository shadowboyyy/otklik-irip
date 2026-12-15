import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api, ApiError, tokenStore } from '../api/client'
import type { TokenOut, User } from '../api/types'

import { AuthContext } from './context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [ready, setReady] = useState(() => !tokenStore.get())

  useEffect(() => {
    if (!tokenStore.get()) return
    api
      .get<User>('/api/auth/me')
      .then(setUser)
      .catch((error: unknown) => {
        if (error instanceof ApiError && error.status === 401) tokenStore.clear()
      })
      .finally(() => setReady(true))
  }, [])

  const login = useCallback(async (userId: number) => {
    const result = await api.post<TokenOut>('/api/auth/presentation-login', { user_id: userId })
    tokenStore.set(result.token)
    setUser(result.user)
    return result.user
  }, [])

  const logout = useCallback(() => {
    tokenStore.clear()
    setUser(null)
  }, [])

  const value = useMemo(() => ({ user, ready, login, logout }), [user, ready, login, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
