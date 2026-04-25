import { clerkMiddleware } from '@clerk/tanstack-react-start/server'
import { createStart } from '@tanstack/react-start'
import { configureRepositories } from './server/repos'

if (typeof window === 'undefined') {
  void import('./server/repos/drizzle').then(({ createDrizzleRepositories }) => {
    configureRepositories(createDrizzleRepositories())
  })
}

export const startInstance = createStart(() => {
  return {
    requestMiddleware: [clerkMiddleware()],
  }
})
