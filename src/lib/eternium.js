const API_URL = import.meta.env.VITE_ETERNIUM_API_URL
const API_KEY = import.meta.env.VITE_ETERNIUM_API_KEY

async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'X-API-Key': API_KEY,
      ...options.headers,
    },
  })
  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: res.statusText }))
    throw new Error(error.message || error.error || `API error ${res.status}`)
  }
  return res.json()
}

export function getUsage() {
  return request('/v1/usage')
}

export function getModels() {
  return request('/v1/models')
}

export function getTiers() {
  return request('/v1/tiers')
}

export function generate(body) {
  return request('/v1/generate', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export function getTask(taskId) {
  return request(`/v1/tasks/${taskId}`)
}

export function getTaskDownload(taskId) {
  return request(`/v1/tasks/${taskId}/download`)
}
