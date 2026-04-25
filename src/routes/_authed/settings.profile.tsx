import { createFileRoute } from '@tanstack/react-router'
import { ProfileForm } from '~/features/profiles/components/ProfileForm'
import { getMyProfileSettings } from '~/features/profiles/server'

export const Route = createFileRoute('/_authed/settings/profile')({
  loader: () => getMyProfileSettings(),
  component: ProfileSettingsPage,
})

function ProfileSettingsPage() {
  const data = Route.useLoaderData()

  return (
    <main>
      <h1>Profile settings</h1>
      <ProfileForm profile={data.profile} />
    </main>
  )
}
