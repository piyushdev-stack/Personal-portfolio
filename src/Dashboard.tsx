'use client'

import { useEffect, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { githubProfileUrl, githubUsername } from './profile'

type Profile = {
  public_repos: number
  followers: number
  following: number
}

type Activity = {
  id: string
  type: string
  repo: { name: string }
  created_at: string
}

type LoadState<T> =
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error' }

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isProfile(value: unknown): value is Profile {
  return isRecord(value) && typeof value.public_repos === 'number' &&
    typeof value.followers === 'number' && typeof value.following === 'number'
}

function isActivity(value: unknown): value is Activity {
  return isRecord(value) && typeof value.id === 'string' &&
    typeof value.type === 'string' && typeof value.created_at === 'string' &&
    !Number.isNaN(Date.parse(value.created_at)) &&
    isRecord(value.repo) && typeof value.repo.name === 'string'
}

async function getGithubData(path: string, signal: AbortSignal): Promise<unknown> {
  const response = await fetch(`https://api.github.com/users/${githubUsername}${path}`, { signal })
  if (!response.ok) throw new Error(`GitHub returned ${response.status}`)
  return response.json()
}

export default function Dashboard() {
  const [profile, setProfile] = useState<LoadState<Profile>>({ status: 'loading' })
  const [activity, setActivity] = useState<LoadState<Activity[]>>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setProfile({ status: 'loading' })
    setActivity({ status: 'loading' })

    getGithubData('', controller.signal)
      .then((data) => {
        if (!isProfile(data)) throw new Error('Invalid GitHub profile response')
        setProfile({ status: 'success', data })
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          console.error('Unable to load GitHub profile:', error)
          setProfile({ status: 'error' })
        }
      })

    getGithubData('/events/public?per_page=6', controller.signal)
      .then((data) => {
        if (!Array.isArray(data) || !data.every(isActivity)) {
          throw new Error('Invalid GitHub activity response')
        }
        setActivity({ status: 'success', data })
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          console.error('Unable to load GitHub activity:', error)
          setActivity({ status: 'error' })
        }
      })

    return () => controller.abort()
  }, [attempt])

  return (
    <div className="dashboard">
      <div className="dashboard-heading">
        <div><p className="eyebrow">Live from GitHub</p><h2>Public activity</h2></div>
        <a href={githubProfileUrl} target="_blank" rel="noreferrer">View profile <ArrowUpRight size={17} /></a>
      </div>
      {profile.status === 'loading' && <p role="status">Loading GitHub profile...</p>}
      {profile.status === 'success' && (
        <div className="dashboard-metrics">
          {[
            ['Public repositories', profile.data.public_repos],
            ['Followers', profile.data.followers],
            ['Following', profile.data.following],
          ].map(([label, value]) => (
            <article key={label}><strong>{value}</strong><span>{label}</span></article>
          ))}
        </div>
      )}
      {profile.status === 'error' && <p role="alert">GitHub profile data is unavailable right now.</p>}

      <div className="dashboard-panel">
        <h3>Recent public events</h3>
        {activity.status === 'loading' && <p role="status">Loading recent activity...</p>}
        {activity.status === 'error' && <p role="alert">GitHub activity is unavailable right now.</p>}
        {activity.status === 'success' && (
          activity.data.length === 0
            ? <p>No recent public activity available.</p>
            : <ul>{activity.data.map((event) => (
              <li key={event.id}>
                <div>
                  <strong>{event.type.replace(/Event$/, '').replace(/([a-z])([A-Z])/g, '$1 $2')}</strong>
                  <span>{event.repo.name}</span>
                </div>
                <time dateTime={event.created_at}>{new Date(event.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</time>
              </li>
            ))}</ul>
        )}
      </div>
      {(profile.status === 'error' || activity.status === 'error') && (
        <button className="dashboard-retry" type="button" onClick={() => setAttempt((value) => value + 1)}>Retry GitHub data</button>
      )}
      <div className="dashboard-panel dashboard-skills">
        <h3>Skills &amp; focus</h3>
        <div className="tags">{['React', 'Next.js', 'TypeScript', 'Node.js', 'Solidity', 'PostgreSQL', 'FinTech', 'Product Thinking'].map((skill) => <span key={skill}>{skill}</span>)}</div>
      </div>
    </div>
  )
}
