import client from './client'

// GET /analytics/summary
export async function getSummary() {
  const res = await client.get('/analytics/summary')
  return res.data
}

// GET /analytics/monthly-trend
export async function getMonthlyTrend() {
  const res = await client.get('/analytics/monthly-trend')
  return res.data
}

// GET /analytics/by-category
export async function getCategoryBreakdown() {
  const res = await client.get('/analytics/by-category')
  return res.data
}

// GET /analytics/daily-spend
export async function getDailySpend() {
  const res = await client.get('/analytics/daily-spend')
  return res.data
}