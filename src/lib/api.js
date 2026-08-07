const API_URL = import.meta.env.VITE_API_URL

function extractErrorMessage(data) {
  if (data.error) return data.error
  if (data.errors) return Object.values(data.errors).flat().join(' ')
  if (data.message) return data.message
  return 'Something went wrong.'
}

export async function fetchBikeTypes() {
  const res = await fetch(`${API_URL}/bike-types`)
  if (!res.ok) throw new Error('Failed to load bikes')
  return res.json()
}

export async function fetchBikeType(id) {
  const res = await fetch(`${API_URL}/bike-types/${id}`)
  if (!res.ok) throw new Error('Failed to load bike')
  return res.json()
}

export async function createBooking(payload) {
  const res = await fetch(`${API_URL}/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify(payload),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(extractErrorMessage(data))
  return data
}

export async function adminLogin(email, password) {
  const res = await fetch(`${API_URL}/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(extractErrorMessage(data))
  return data
}

export async function adminFetchBikeTypes(token) {
  const res = await fetch(`${API_URL}/admin/bike-types`, {
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
  })
  if (!res.ok) throw new Error('Failed to load bikes')
  return res.json()
}

export async function adminUpdateBikeType(token, id, payload) {
  const res = await fetch(`${API_URL}/admin/bike-types/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(extractErrorMessage(data))
  return data
}

export async function adminCreateBikeType(token, payload) {
  const res = await fetch(`${API_URL}/admin/bike-types`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, Accept: 'application/json' },
    body: JSON.stringify(payload),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(extractErrorMessage(data))
  return data
}

export async function adminUploadBikeImage(token, id, file) {
  const formData = new FormData()
  formData.append('image', file)
  const res = await fetch(`${API_URL}/admin/bike-types/${id}/image`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    body: formData,
  })
  const data = await res.json()
  if (!res.ok) throw new Error(extractErrorMessage(data))
  return data
}

export async function adminSyncPricingRules(token, id, rules) {
  const res = await fetch(`${API_URL}/admin/bike-types/${id}/pricing-rules`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, Accept: 'application/json' },
    body: JSON.stringify({ rules }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(extractErrorMessage(data))
  return data
}

export async function adminFetchBookings(token) {
  const res = await fetch(`${API_URL}/admin/bookings`, {
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
  })
  if (!res.ok) throw new Error('Failed to load bookings')
  return res.json()
}

export async function adminUpdateBooking(token, id, payload) {
  const res = await fetch(`${API_URL}/admin/bookings/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, Accept: 'application/json' },
    body: JSON.stringify(payload),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(extractErrorMessage(data))
  return data
}

export async function adminCancelBooking(token, id) {
  const res = await fetch(`${API_URL}/admin/bookings/${id}/cancel`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
  })
  const data = await res.json()
  if (!res.ok) throw new Error(extractErrorMessage(data))
  return data
}

export async function adminDeleteBooking(token, id) {
  const res = await fetch(`${API_URL}/admin/bookings/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
  })
  const data = await res.json()
  if (!res.ok) throw new Error(extractErrorMessage(data))
  return data
}

export async function adminDeleteBikeType(token, id) {
  const res = await fetch(`${API_URL}/admin/bike-types/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
  })
  const data = await res.json()
  if (!res.ok) throw new Error(extractErrorMessage(data))
  return data
}

export async function adminAddBookingLine(token, reservationRef, payload) {
  const res = await fetch(`${API_URL}/admin/bookings/${reservationRef}/lines`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, Accept: 'application/json' },
    body: JSON.stringify(payload),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(extractErrorMessage(data))
  return data
}

export async function fetchBikeAvailability(bikeTypeId, startDate, endDate) {
  const res = await fetch(`${API_URL}/bike-types/${bikeTypeId}/availability?start_date=${startDate}&end_date=${endDate}`)
  if (!res.ok) throw new Error('Failed to check availability')
  return res.json()
}