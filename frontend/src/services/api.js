const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')

async function parseJsonSafe(response) {
  try {
    return await response.json()
  } catch {
    return null
  }
}

export async function checkApiHealth() {
  const response = await fetch(`${API_BASE}/health`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  })
  const data = await parseJsonSafe(response)
  if (!response.ok) {
    throw new Error(data?.detail || `Health check failed (${response.status})`)
  }
  return data
}

export async function fetchClasses() {
  const response = await fetch(`${API_BASE}/classes`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  })
  const data = await parseJsonSafe(response)
  if (!response.ok) {
    throw new Error(data?.detail || `Could not fetch classes (${response.status})`)
  }
  return data
}

export async function predictTomatoLeaf(file) {
  const formData = new FormData()
  formData.append('file', file)

  let response
  try {
    response = await fetch(`${API_BASE}/predict`, {
      method: 'POST',
      body: formData,
    })
  } catch {
    throw new Error(
      'Cannot connect to the Keras backend API on port 8000. Start the backend server with "npm run backend" and try again.'
    )
  }

  const data = await parseJsonSafe(response)
  if (!response.ok) {
    throw new Error(
      data?.detail || `Prediction request failed with status ${response.status}.`
    )
  }

  return data
}
