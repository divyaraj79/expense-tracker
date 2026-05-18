import client from './client'

// GET /budgets/
export async function getBudgets() {
  const res = await client.get('/budgets/')
  return res.data
}

// POST /budgets/
export async function createBudget(data) {
  const res = await client.post('/budgets/', data)
  return res.data
}

// PUT /budgets/:id
export async function updateBudget(id, data) {
  const res = await client.put(`/budgets/${id}`, data)
  return res.data
}

// DELETE /budgets/:id
export async function deleteBudget(id) {
  await client.delete(`/budgets/${id}`)
}