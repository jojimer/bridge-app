'use client'

import { useEffect, useState } from 'react'

interface User {
  id: string
  email: string
  username: string
  role: string
  products?: any[]
  subscription?: any
  businessProfile?: any
  creatorProfile?: any
}

export async function getCurrentUserClient(): Promise<User | null> {
  try {
    const response = await fetch('/api/auth/current-user', {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      return null
    }

    const data = await response.json()
    return data.user || null
  } catch (error) {
    console.error('Error fetching current user:', error)
    return null
  }
}

export function useCurrentUser() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const userData = await getCurrentUserClient()
        setUser(userData)
      } catch (error) {
        console.error('Error fetching user:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchUser()
  }, [])

  return { user, loading }
}
