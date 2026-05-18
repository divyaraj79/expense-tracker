import client from './client'

// GET /insights/
export async function getInsights() {
  const res = await client.get('/insights/')
  return res.data
}