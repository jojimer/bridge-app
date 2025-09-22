import { headers } from 'next/headers'
import prisma from './db'

export async function getCurrentUser() {
  const headerStore = await headers()
  const userId = headerStore.get('x-user-id')
  
  if (!userId) {
    return null
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        products: {
          include: {
            contents: true
          }
        },
        subscription: true,
        businessProfile: true,
        creatorProfile: true
      }
    })

    return user
  } catch (error) {
    console.error('Error fetching current user:', error)
    return null
  }
}

export async function requireUser() {
  const user = await getCurrentUser()
  
  if (!user) {
    throw new Error('Authentication required')
  }
  
  return user
}
