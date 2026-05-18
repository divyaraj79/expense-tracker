import client from './client'

// GET /categories/
export async function getCategories() {
  const res = await client.get('/categories/')
  return res.data
}

// POST /categories/
export async function createCategory(data) {
  const res = await client.post('/categories/', data)
  return res.data
}