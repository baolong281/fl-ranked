import { auth } from '@clerk/tanstack-react-start/server'

export async function getOptionalClerkUserId() {
  const { userId } = await auth()
  return userId ?? null
}

export async function requireClerkUserId() {
  const userId = await getOptionalClerkUserId()

  if (!userId) {
    throw new Error('Not authenticated')
  }

  return userId
}
