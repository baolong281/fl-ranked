import { createFileRoute } from '@tanstack/react-router'
import { getProfilePageData } from '~/features/profiles/server'

export const Route = createFileRoute('/profile/$handle')({
  loader: ({ params }) => getProfilePageData({ data: params.handle }),
  component: ProfilePage,
})

function ProfilePage() {
  const data = Route.useLoaderData()

  if (!data.profile) {
    return <p>Profile not found.</p>
  }

  return (
    <main>
      <h1>{data.profile.displayName}</h1>
      <p>@{data.profile.handle}</p>
      <p>{data.profile.bio}</p>
      <p>ELO: {data.profile.elo}</p>
      <p>Tier: {data.profile.rankTier}</p>
      <p>
        Record: {data.profile.wins}-{data.profile.losses}-{data.profile.draws}
      </p>
      <p>Favorite genres: {data.profile.favoriteGenres.join(', ') || 'none'}</p>
    </main>
  )
}
