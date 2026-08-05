import { useEffect, useState } from 'react'
import {
  adminFetchBookings, adminFetchBikeTypes, adminUpdateBooking,
  adminCancelBooking, adminDeleteBooking, adminAddBookingLine,
} from '../../lib/api'
import { getAdminToken } from '../../lib/adminAuth'

function BookingRow({ booking, bikeTypes, onChange }) {
  const token = getAdminToken()
  const [editing, setEditing] = useState(false)
  const [bikeTypeId, setBikeTypeId] = useState(booking.bike_type_id)
  const [quantity, setQuantity] = useState(booking.quantity)
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)

  async function save() {
    setSaving(true)
    setError(null)
    try {
      await adminUpdateBooking(token, booking.id, { bike_type_id: Number(bikeTypeId), quantity: Number(quantity) })
      setEditing(false)
      onChange()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function cancel() {
    if (!confirm('Cancel this booking line?')) return
    await adminCancelBooking(token, booking.id)
    onChange()
  }

  async function remove() {
    if (!confirm('Permanently delete this booking line? This cannot be undone.')) return
    await adminDeleteBooking(token, booking.id)
    onChange()
  }

  return (
    <div className="border-t border-gray-100 py-3 flex flex-wrap items-center gap-3 text-sm">
      {editing ? (
        <>
          <select value={bikeTypeId} onChange={(e) => setBikeTypeId(e.target.value)}
            className="border border-gray-300 rounded px-2 py-1">
            {bikeTypes.map((bt) => <option key={bt.id} value={bt.id}>{bt.name}</option>)}
          </select>
          <input type="number" min={1} value={quantity} onChange={(e) => setQuantity(e.target.value)}
            className="w-16 border border-gray-300 rounded px-2 py-1" />
          <button onClick={save} disabled={saving} className="bg-orange-500 text-black px-3 py-1 rounded font-semibold">
            {saving ? 'Saving...' : 'Save'}
          </button>
          <button onClick={() => setEditing(false)} className="text-gray-500">Cancel edit</button>
          {error && <span className="text-red-600 w-full">{error}</span>}
        </>
      ) : (
        <>
          <span className="text-black font-medium">{booking.bike_type?.name}</span>
          <span className="text-gray-500">&times; {booking.quantity}</span>
          <span className={booking.status === 'confirmed' ? 'text-green-600' : 'text-gray-400'}>
            {booking.status}
          </span>
          <span className="text-gray-500">€{Number(booking.total_price).toFixed(2)}</span>
          {booking.status === 'confirmed' && (
            <>
              <button onClick={() => setEditing(true)} className="text-orange-600 font-semibold">Edit</button>
              <button onClick={cancel} className="text-gray-600">Cancel</button>
            </>
          )}
          <button onClick={remove} className="text-red-600">Delete</button>
        </>
      )}
    </div>
  )
}

function AddLineForm({ reservationRef, bikeTypes, onAdded }) {
  const token = getAdminToken()
  const [open, setOpen] = useState(false)
  const [bikeTypeId, setBikeTypeId] = useState(bikeTypes[0]?.id || '')
  const [quantity, setQuantity] = useState(1)
  const [error, setError] = useState(null)
  const [adding, setAdding] = useState(false)

  async function handleAdd() {
    setError(null)
    setAdding(true)
    try {
      await adminAddBookingLine(token, reservationRef, { bike_type_id: Number(bikeTypeId), quantity: Number(quantity) })
      setOpen(false)
      setQuantity(1)
      onAdded()
    } catch (err) {
      setError(err.message)
    } finally {
      setAdding(false)
    }
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="mt-3 pt-3 border-t border-dashed border-gray-200 w-full text-left text-orange-600 text-sm font-semibold hover:text-orange-700"
      >
        + Add another bike type to this order
      </button>
    )
  }

  return (
    <div className="mt-3 pt-3 border-t border-dashed border-gray-200 bg-orange-50 rounded p-3">
      <p className="text-sm font-semibold text-black mb-2">Add bike type to this order</p>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <select value={bikeTypeId} onChange={(e) => setBikeTypeId(e.target.value)}
          className="border border-gray-300 rounded px-2 py-1">
          {bikeTypes.map((bt) => <option key={bt.id} value={bt.id}>{bt.name}</option>)}
        </select>
        <input type="number" min={1} value={quantity} onChange={(e) => setQuantity(e.target.value)}
          className="w-16 border border-gray-300 rounded px-2 py-1" />
        <button onClick={handleAdd} disabled={adding}
          className="bg-orange-500 hover:bg-orange-600 disabled:bg-gray-400 text-black px-3 py-1 rounded font-semibold">
          {adding ? 'Adding...' : 'Add'}
        </button>
        <button onClick={() => setOpen(false)} className="text-gray-500">Cancel</button>
      </div>
      {error && <p className="text-red-600 text-sm mt-2">{error}</p>}
    </div>
  )
}

export default function BookingsPanel() {
  const token = getAdminToken()
  const [groups, setGroups] = useState({})
  const [bikeTypes, setBikeTypes] = useState([])
  const [loading, setLoading] = useState(true)

  function reload() {
    setLoading(true)
    Promise.all([adminFetchBookings(token), adminFetchBikeTypes(token)])
      .then(([bookings, bikes]) => { setGroups(bookings); setBikeTypes(bikes) })
      .finally(() => setLoading(false))
  }

  useEffect(reload, [])

  if (loading) return <p className="text-gray-500">Loading...</p>

  const refs = Object.keys(groups)

  if (refs.length === 0) return <p className="text-gray-500">No bookings yet.</p>

  return (
    <div className="space-y-6">
      {refs.map((ref) => {
        const lines = groups[ref]
        const guest = lines[0]
        return (
          <div key={ref} className="border border-gray-200 rounded-lg p-4">
            <div className="flex justify-between items-start mb-1">
              <div>
                <p className="font-semibold text-black">{guest.guest_name}</p>
                <p className="text-sm text-gray-500">{guest.guest_email} · {guest.guest_phone}</p>
              </div>
              <p className="text-sm text-gray-500">{guest.start_date} &rarr; {guest.end_date}</p>
            </div>
            <p className="text-xs text-gray-400 font-mono mb-2">{ref}</p>
            {lines.map((b) => (
              <BookingRow key={b.id} booking={b} bikeTypes={bikeTypes} onChange={reload} />
            ))}
            <AddLineForm reservationRef={ref} bikeTypes={bikeTypes} onAdded={reload} />
          </div>
        )
      })}
    </div>
  )
}