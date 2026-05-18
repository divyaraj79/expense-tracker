import client from './client'

// GET /transactions?month=YYYY-MM&type=income|expense&category_id=
export async function getTransactions(filters = {}) {
  const params = {}
  if (filters.month)       params.month       = filters.month
  if (filters.type)        params.type        = filters.type
  if (filters.category_id) params.category_id = filters.category_id

  const res = await client.get('/transactions/', { params })
  return res.data
}

// GET /transactions/:id
export async function getTransaction(id) {
  const res = await client.get(`/transactions/${id}`)
  return res.data
}

// POST /transactions
export async function createTransaction(data) {
  const res = await client.post('/transactions/', data)
  return res.data
}

// PUT /transactions/:id
export async function updateTransaction(id, data) {
  const res = await client.put(`/transactions/${id}`, data)
  return res.data
}

// DELETE /transactions/:id
export async function deleteTransaction(id) {
  await client.delete(`/transactions/${id}`)
}