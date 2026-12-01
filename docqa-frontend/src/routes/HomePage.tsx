import { useQuery } from '@tanstack/react-query'
import { meQuery } from '../lib/auth'

export default function HomePage() {
  const { data: user } = useQuery(meQuery)

  return (
    <main>
      <h1>DocQA</h1>
      <p>
        Signed in as <strong>{user?.email}</strong>
      </p>
    </main>
  )
}
