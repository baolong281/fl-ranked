import { createFileRoute } from '@tanstack/react-router'
import { HomePage } from '~/features/home/components/HomePage'
import { getHomePageData } from '~/features/home/server'

export const Route = createFileRoute('/')({
  loader: () => getHomePageData(),
  component: Home,
})

function Home() {
  const data = Route.useLoaderData()
  return <HomePage data={data} />
}
