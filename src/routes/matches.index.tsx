import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/matches/')({
  component: MatchesIndexPage,
})

function MatchesIndexPage() {
  return <p>Select a match.</p>
}
