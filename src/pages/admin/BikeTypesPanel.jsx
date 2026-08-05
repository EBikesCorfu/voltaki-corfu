import { useEffect, useState } from 'react'
import {
  adminFetchBikeTypes, adminUpdateBikeType, adminCreateBikeType,
  adminUploadBikeImage, adminSyncPricingRules, adminDeleteBikeType,
} from '../../lib/api'
import { getAdminToken } from '../../lib/adminAuth'

function PricingEditor({ rows, setRows }) {
  function updateRow(i, field, value) {
    setRows((r) => r.map((row, idx) => (idx === i ? { ...row, [field]: value } : row)))
  }
  function removeRow(i) {
    setRows((r) => r.filter((_, idx) => idx !== i))
  }
  return (
    <div>
      {rows.map((row, i) => (
        <div key={i} className="flex gap-2 mb-2 items-center">
          <input type="number" min={1} placeholder="Days" value={row.day_number}
            onChange={(e) => updateRow(i, 'day_number', e.target.value)}
            className="w-24 border border-gray-300 rounded px-2 py-1.5" />
          <span className="text-gray-400">&rarr;</span>
          <input type="number" min={0} step="0.01" placeholder="Total €" value={row.total_price}
            onChange={(e) => updateRow(i, 'total_price', e.target.value)}
            className="w-28 border border-gray-300 rounded px-2 py-1.5" />
          <button type="button" onClick={() => removeRow(i)} className="text-red-500 text-sm">&times;</button>
        </div>
      ))}
      <button type="button"
        onClick={() => setRows((r) => [...r, { day_number: r.length + 1, total_price: '' }])}
        className="text-orange-600 text-sm font-semibold">
        + Add pricing row
      </button>
    </div>
  )
}

function NewBikeForm({ onCreated }) {
  const token = getAdminToken()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [totalQuantity, setTotalQuantity] = useState(1)
  const [pricingRows, setPricingRows] = useState([{ day_number: 1, total_price: '' }])
  const [imageFile, setImageFile] = useState(null)
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      const bike = await adminCreateBikeType(token, {
        name, description, total_quantity: Number(totalQuantity),
      })

      const rules = pricingRows
        .filter((r) => r.day_number && r.total_price !== '')
        .map((r) => ({ day_number: Number(r.day_number), total_price: Number(r.total_price) }))
      if (rules.length > 0) {
        await adminSyncPricingRules(token, bike.id, rules)
      }

      if (imageFile) {
        await adminUploadBikeImage(token, bike.id, imageFile)
      }

      setName(''); setDescription(''); setTotalQuantity(1)
      setPricingRows([{ day_number: 1, total_price: '' }])
      setImageFile(null)
      onCreated()
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="border border-orange-300 bg-orange-50 rounded-lg p-4 mb-8">
      <h3 className="font-semibold text-black mb-3">Add New Bike Type</h3>
      <div className="grid sm:grid-cols-2 gap-3 mb-3">
        <input required placeholder="Name" value={name} onChange={(e) => setName(e.target.value)}
          className="border border-gray-300 rounded px-3 py-2" />
        <input type="number" min={0} required placeholder="Total quantity" value={totalQuantity}
          onChange={(e) => setTotalQuantity(e.target.value)}
          className="border border-gray-300 rounded px-3 py-2" />
      </div>
      <textarea placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)}
        className="w-full border border-gray-300 rounded px-3 py-2 mb-3" rows={2} />

      <label className="block mb-3">
        <span className="text-sm text-gray-600">Photo (optional)</span>
        <input type="file" accept="image/*"
          onChange={(e) => setImageFile(e.target.files[0] || null)}
          className="block text-sm mt-1" />
      </label>

      <p className="text-sm text-gray-600 mb-2">Pricing (day count &rarr; total price)</p>
      <PricingEditor rows={pricingRows} setRows={setPricingRows} />

      {error && <p className="text-red-600 text-sm my-3 bg-red-50 border border-red-200 rounded px-3 py-2">{error}</p>}

      <button type="submit" disabled={submitting}
        className="mt-3 bg-orange-500 hover:bg-orange-600 disabled:bg-gray-400 text-black font-bold px-5 py-2 rounded">
        {submitting ? 'Creating...' : 'Create Bike Type'}
      </button>
    </form>
  )
}

function BikeCard({ bike, onChange }) {
  const token = getAdminToken()
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(bike.name)
  const [description, setDescription] = useState(bike.description || '')
  const [pricingRows, setPricingRows] = useState(
    bike.pricing_rules?.length
      ? bike.pricing_rules.map((r) => ({ day_number: r.day_number, total_price: r.total_price }))
      : [{ day_number: 1, total_price: '' }]
  )
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)

  async function saveAll() {
    setSaving(true)
    setError(null)
    try {
      await adminUpdateBikeType(token, bike.id, { name, description })
      const rules = pricingRows
        .filter((r) => r.day_number && r.total_price !== '')
        .map((r) => ({ day_number: Number(r.day_number), total_price: Number(r.total_price) }))
      if (rules.length > 0) {
        await adminSyncPricingRules(token, bike.id, rules)
      }
      setEditing(false)
      onChange()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleQuantityChange(val) {
    try {
      await adminUpdateBikeType(token, bike.id, { total_quantity: val })
      onChange()
    } catch (err) { alert(err.message) }
  }

  async function handleToggleActive() {
    try {
      await adminUpdateBikeType(token, bike.id, { is_active: !bike.is_active })
      onChange()
    } catch (err) { alert(err.message) }
  }

  async function handleImageUpload(file) {
    try {
      await adminUploadBikeImage(token, bike.id, file)
      onChange()
    } catch (err) { alert(err.message) }
  }
 
  async function handleDelete() {
    if (!confirm(`Delete "${bike.name}" permanently? This cannot be undone.`)) return
        try {
            await adminDeleteBikeType(token, bike.id)
            onChange()
        } catch (err) {
            alert(err.message)
        }
    }

  if (!editing) {
    return (
      <div className="border border-gray-200 rounded-lg p-4 flex items-center gap-4">
        <div className="w-20 h-20 bg-gray-100 rounded overflow-hidden flex-shrink-0">
          {bike.image_url && <img src={bike.image_url} alt={bike.name} className="w-full h-full object-cover" />}
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-black">{bike.name}</h3>
          <p className="text-sm text-gray-500">
            {bike.is_active ? <span className="text-green-600">Active</span> : <span className="text-gray-400">Inactive</span>}
            {' · '}{bike.pricing_rules?.length || 0} pricing rows
          </p>
        </div>
        <div className="flex items-center gap-3">
          <label className="text-sm text-gray-600">
            Stock:
            <input type="number" min={0} defaultValue={bike.total_quantity}
              onBlur={(e) => {
                const val = Number(e.target.value)
                if (val !== bike.total_quantity) handleQuantityChange(val)
              }}
              className="ml-2 w-20 border border-gray-300 rounded px-2 py-1" />
          </label>
          <button onClick={handleToggleActive}
            className={`text-sm px-3 py-1.5 rounded font-semibold ${
              bike.is_active ? 'bg-gray-100 text-gray-700 hover:bg-gray-200' : 'bg-orange-500 text-black hover:bg-orange-600'
            }`}>
            {bike.is_active ? 'Deactivate' : 'Activate'}
          </button>
          <button onClick={() => setEditing(true)} className="text-orange-600 font-semibold text-sm">
            Edit details
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="border border-orange-300 bg-orange-50 rounded-lg p-4">
      <div className="flex gap-4 mb-3">
        <div className="w-20 h-20 bg-gray-100 rounded overflow-hidden flex-shrink-0">
          {bike.image_url && <img src={bike.image_url} alt={bike.name} className="w-full h-full object-cover" />}
        </div>
        <div className="flex-1">
          <input value={name} onChange={(e) => setName(e.target.value)}
            className="w-full border border-gray-300 rounded px-3 py-2 mb-2 font-semibold" />
          <input type="file" accept="image/*"
            onChange={(e) => e.target.files[0] && handleImageUpload(e.target.files[0])}
            className="text-xs" />
        </div>
      </div>

      <textarea value={description} onChange={(e) => setDescription(e.target.value)}
        className="w-full border border-gray-300 rounded px-3 py-2 mb-3" rows={3} placeholder="Description" />

      <p className="text-sm text-gray-600 mb-2">Pricing (day count &rarr; total price)</p>
      <PricingEditor rows={pricingRows} setRows={setPricingRows} />

      {error && <p className="text-red-600 text-sm my-3 bg-red-50 border border-red-200 rounded px-3 py-2">{error}</p>}

      <div className="flex gap-3 mt-3 items-center">
            <button onClick={saveAll} disabled={saving}
                className="bg-orange-500 hover:bg-orange-600 disabled:bg-gray-400 text-black font-bold px-5 py-2 rounded">
                {saving ? 'Saving...' : 'Save Changes'}
            </button>
            <button onClick={() => setEditing(false)} className="text-gray-600 px-3 py-2">Cancel</button>
            <button onClick={handleDelete} className="ml-auto text-red-600 text-sm font-semibold hover:text-red-700">
                Delete this bike type
            </button>
        </div>
    </div>
  )
}

export default function BikeTypesPanel() {
  const token = getAdminToken()
  const [bikes, setBikes] = useState([])
  const [loading, setLoading] = useState(true)

  function reload() {
    setLoading(true)
    adminFetchBikeTypes(token).then(setBikes).finally(() => setLoading(false))
  }

  useEffect(reload, [])

  return (
    <div>
      <NewBikeForm onCreated={reload} />
      {loading && <p className="text-gray-500">Loading...</p>}
      <div className="space-y-4">
        {bikes.map((bike) => (
          <BikeCard key={bike.id} bike={bike} onChange={reload} />
        ))}
      </div>
    </div>
  )
}