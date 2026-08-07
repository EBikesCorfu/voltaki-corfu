import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Header from '../components/Header'
import { fetchBikeType, fetchBikeTypes, createBooking, fetchBikeAvailability } from '../lib/api'
import NotFoundPage from './NotFoundPage'

function calculatePrice(pricingRules, days) {
  if (!pricingRules || pricingRules.length === 0) return null
  const sorted = [...pricingRules].sort((a, b) => a.day_number - b.day_number)
  const exact = sorted.find((r) => r.day_number === days)
  if (exact) return parseFloat(exact.total_price)
  const maxRule = sorted[sorted.length - 1]
  if (days > maxRule.day_number) {
    const marginalRate =
      sorted.length >= 2
        ? parseFloat(sorted[sorted.length - 1].total_price) - parseFloat(sorted[sorted.length - 2].total_price)
        : parseFloat(maxRule.total_price) / maxRule.day_number
    const extraDays = days - maxRule.day_number
    return parseFloat(maxRule.total_price) + marginalRate * extraDays
  }
  return null
}

function daysBetween(start, end) {
  const s = new Date(start)
  const e = new Date(end)
  return Math.round((e - s) / (1000 * 60 * 60 * 24)) + 1
}

function todayStr() {
  return new Date().toISOString().split('T')[0]
}

export default function BookingPage() {
  const { bikeTypeId } = useParams()
  const navigate = useNavigate()

  const [bike, setBike] = useState(null)
  const [loadError, setLoadError] = useState(null)
  const [otherBikes, setOtherBikes] = useState([])

  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [quantity, setQuantity] = useState(1)

  // Extra bike types added to this same order — replaces a shopping cart
  const [extraItems, setExtraItems] = useState([]) // [{ bikeTypeId, name, quantity, pricingRules, totalQuantity }]
  const [addBikeId, setAddBikeId] = useState('')
  const [addQuantity, setAddQuantity] = useState(1)
  const [addError, setAddError] = useState(null)
  const [addingBike, setAddingBike] = useState(false)

  const [guestName, setGuestName] = useState('')
  const [guestEmail, setGuestEmail] = useState('')
  const [guestPhone, setGuestPhone] = useState('')

  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [confirmation, setConfirmation] = useState(null)

  const [availableToday, setAvailableToday] = useState(null) // null = not checked yet

  useEffect(() => {
    if (!bike) {
      setAvailableToday(null)
      return
    }
    const days = startDate && endDate ? daysBetween(startDate, endDate) : 0
    if (days <= 0) {
      setAvailableToday(null)
      return
    }
    fetchBikeAvailability(bike.id, startDate, endDate)
      .then((data) => setAvailableToday(data.available))
      .catch(() => setAvailableToday(null))
  }, [bike, startDate, endDate])

  useEffect(() => {
    fetchBikeType(bikeTypeId)
      .then(setBike)
      .catch((err) => setLoadError(err.message))
    fetchBikeTypes()
      .then(setOtherBikes)
      .catch(() => {}) // non-critical — "add another bike" just won't offer options
  }, [bikeTypeId])

  // Reset extra items if the guest navigates to a different bike's page directly
  useEffect(() => {
    setExtraItems([])
  }, [bikeTypeId])

  if (loadError) {
    return <NotFoundPage />
  }

  if (!bike) {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <div className="text-gray-500 flex items-center justify-center py-24">Loading...</div>
      </div>
    )
  }

  const days = startDate && endDate ? daysBetween(startDate, endDate) : 0
  const validDates = days > 0
  const unitPrice = validDates ? calculatePrice(bike.pricing_rules, days) : null
  const primaryTotal = unitPrice !== null ? unitPrice * quantity : null

  const extraTotals = extraItems.map((item) => {
    const price = validDates ? calculatePrice(item.pricingRules, days) : null
    return price !== null ? price * item.quantity : null
  })

  const anyPriceMissing = primaryTotal === null || extraTotals.some((t) => t === null)
  const grandTotal = anyPriceMissing
    ? null
    : primaryTotal + extraTotals.reduce((sum, t) => sum + t, 0)

  const availableToAdd = otherBikes.filter(
    (b) => b.id !== bike.id && !extraItems.some((item) => item.bikeTypeId === b.id)
  )

  async function handleAddExtraBike() {
    if (!addBikeId) return
    setAddError(null)
    setAddingBike(true)
    try {
      const full = await fetchBikeType(addBikeId)
      setExtraItems((prev) => [
        ...prev,
        {
          bikeTypeId: full.id,
          name: full.name,
          quantity: Number(addQuantity),
          pricingRules: full.pricing_rules,
          totalQuantity: full.total_quantity,
        },
      ])
      setAddBikeId('')
      setAddQuantity(1)
    } catch (err) {
      setAddError(err.message)
    } finally {
      setAddingBike(false)
    }
  }

  function handleRemoveExtraBike(bikeTypeIdToRemove) {
    setExtraItems((prev) => prev.filter((item) => item.bikeTypeId !== bikeTypeIdToRemove))
  }

  const canSubmit =
    validDates && !anyPriceMissing && quantity >= 1 &&
    guestName.trim() && guestEmail.trim() && guestPhone.trim() && !submitting

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitError(null)
    setSubmitting(true)

    const items = [
      { bike_type_id: bike.id, quantity },
      ...extraItems.map((item) => ({ bike_type_id: item.bikeTypeId, quantity: item.quantity })),
    ]

    try {
      const result = await createBooking({
        guest: { name: guestName, email: guestEmail, phone: guestPhone },
        start_date: startDate,
        end_date: endDate,
        items,
      })
      setConfirmation(result)
    } catch (err) {
      setSubmitError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (confirmation) {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <div className="flex items-center justify-center px-6 py-24">
          <div className="max-w-md w-full bg-black text-white border border-orange-500/30 rounded-lg p-8 text-center">
            <h1 className="text-2xl font-bold text-orange-500 mb-3">Booking Confirmed</h1>
            <p className="text-gray-300 mb-1">Your reservation is confirmed.</p>
            <p className="text-gray-400 text-sm mt-4">
              Reference: <span className="font-mono text-orange-400">{confirmation.reservation_ref}</span>
            </p>
            <p className="text-gray-400 text-sm mt-1">Total: €{Number(confirmation.total).toFixed(2)}</p>
            <button
              onClick={() => navigate('/')}
              className="mt-6 bg-orange-500 hover:bg-orange-600 text-black font-semibold px-6 py-2 rounded transition-colors"
            >
              Back to bikes
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <div className="max-w-3xl mx-auto px-6 py-12">
        <button onClick={() => navigate('/')} className="text-orange-600 hover:text-orange-700 text-sm mb-6">
          &larr; Back to all bikes
        </button>

        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden mb-4">
              {bike.image_url ? (
                <img src={bike.image_url} alt={bike.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">No image</div>
              )}
            </div>
            <h1 className="text-3xl font-bold text-black">{bike.name}</h1>
            <p className="text-gray-600 mt-2">{bike.description}</p>

            {bike.pricing_rules?.length > 0 && (
              <div className="mt-6">
                <h3 className="text-sm font-semibold text-black mb-2">Pricing</h3>
                <table className="w-full text-sm border border-gray-200 rounded overflow-hidden">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="text-left px-3 py-2 text-gray-600 font-medium">Days</th>
                      <th className="text-right px-3 py-2 text-gray-600 font-medium">Total Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...bike.pricing_rules]
                      .sort((a, b) => a.day_number - b.day_number)
                      .map((rule) => (
                        <tr key={rule.day_number} className="border-t border-orange-200">
                          <td className="px-3 py-2 text-black">{rule.day_number} day{rule.day_number > 1 ? 's' : ''}</td>
                          <td className="px-3 py-2 text-right text-orange-600 font-semibold">€{Number(rule.total_price).toFixed(2)}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}

            <button
              onClick={() => document.getElementById('rent-form')?.scrollIntoView({ behavior: 'smooth' })}
              className="md:hidden inline-block mt-4 bg-orange-500 hover:bg-orange-600 text-black font-bold px-6 py-3 rounded transition-colors"
            >
              Rent This Bike
            </button>
          </div>

          <form
            id="rent-form"
            onSubmit={handleSubmit}
            className="bg-black text-white border border-orange-500/30 rounded-lg p-6"
          >
            <h2 className="text-xl font-semibold mb-4">Book this bike</h2>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <label className="block">
                <span className="text-sm text-orange-400">Start date</span>
                <input
                  type="date" required min={todayStr()} value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value)
                    if (endDate && e.target.value > endDate) setEndDate(e.target.value)
                  }}
                  style={{ colorScheme: 'dark' }}
                  className="mt-1 w-full bg-neutral-900 border border-orange-700 rounded px-3 py-2 text-white focus:border-orange-500 focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="text-sm text-orange-400">End date</span>
                <input
                  type="date" required min={startDate || todayStr()} value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  style={{ colorScheme: 'dark' }}
                  className="mt-1 w-full bg-neutral-900 border border-orange-700 rounded px-3 py-2 text-white focus:border-orange-500 focus:outline-none"
                />
              </label>
            </div>

            <label className="block mb-4">
              <span className="text-sm text-orange-400">Quantity — {bike.name}</span>
              <input
                type="number" min={1} max={availableToday ?? bike.total_quantity} value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Math.min(availableToday ?? bike.total_quantity, Number(e.target.value))))}
                className="mt-1 w-full bg-neutral-900 border border-orange-700 rounded px-3 py-2 text-white focus:border-orange-500 focus:outline-none"
              />
              <span className="text-xs text-orange-400/70">
                {validDates
                  ? `${availableToday ?? '...'} available for these dates`
                  : `Up to ${bike.total_quantity} in our fleet — select dates to check availability`}
              </span>
            </label>

            {/* Extra bike types added to this order */}
            {extraItems.length > 0 && (
              <div className="mb-4 space-y-2">
                {extraItems.map((item) => (
                  <div key={item.bikeTypeId} className="flex items-center justify-between bg-neutral-900 rounded px-3 py-2 text-sm">
                    <span>{item.name} &times; {item.quantity}</span>
                    <button type="button" onClick={() => handleRemoveExtraBike(item.bikeTypeId)} className="text-red-400 hover:text-red-300">
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}

            {availableToAdd.length > 0 && (
              <div className="mb-4 pb-4 border-b border-orange-700">
                <p className="text-sm text-orange-400 mb-2">Want another bike too?</p>
                <div className="flex flex-wrap gap-2">
                  <select
                    value={addBikeId}
                    onChange={(e) => setAddBikeId(e.target.value)}
                    className="bg-neutral-900 border border-orange-700 rounded px-2 py-1.5 text-sm text-white"
                  >
                    <option value="">Choose a bike...</option>
                    {availableToAdd.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                  <input
                    type="number" min={1} value={addQuantity}
                    onChange={(e) => setAddQuantity(e.target.value)}
                    className="w-16 bg-neutral-900 border border-orange-700 rounded px-2 py-1.5 text-sm text-white"
                  />
                  <button
                    type="button"
                    onClick={handleAddExtraBike}
                    disabled={!addBikeId || addingBike}
                    className="bg-orange-500 hover:bg-orange-600 disabled:bg-orange-700 text-black text-sm font-semibold px-3 py-1.5 rounded"
                  >
                    {addingBike ? 'Adding...' : 'Add'}
                  </button>
                </div>
                {addError && <p className="text-red-400 text-xs mt-2">{addError}</p>}
              </div>
            )}

            {validDates && (
              <div className="mb-4 p-3 bg-neutral-900 rounded border border-orange-500/30">
                {!anyPriceMissing ? (
                  <>
                    <p className="text-sm text-orange-400">{days} day{days > 1 ? 's' : ''} total</p>
                    <p className="text-2xl font-bold text-orange-500">€{grandTotal.toFixed(2)}</p>
                  </>
                ) : (
                  <p className="text-sm text-red-400">Pricing unavailable for this date range.</p>
                )}
              </div>
            )}

            <div className="space-y-3 mb-4">
              <input type="text" required placeholder="Full name" value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                className="w-full bg-neutral-900 border border-orange-700 rounded px-3 py-2 text-white focus:border-orange-500 focus:outline-none" />
              <input type="email" required placeholder="Email" value={guestEmail}
                onChange={(e) => setGuestEmail(e.target.value)}
                className="w-full bg-neutral-900 border border-orange-700 rounded px-3 py-2 text-white focus:border-orange-500 focus:outline-none" />
              <input type="tel" required placeholder="Phone number" value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value)}
                className="w-full bg-neutral-900 border border-orange-700 rounded px-3 py-2 text-white focus:border-orange-500 focus:outline-none" />
            </div>

            {submitError && (
              <p className="text-red-400 text-sm mb-4 bg-red-500/10 border border-red-500/30 rounded px-3 py-2">
                {submitError}
              </p>
            )}

            <button
              type="submit" disabled={!canSubmit}
              className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-orange-700 disabled:cursor-not-allowed text-black disabled:text-gray-400 font-bold py-3 rounded transition-colors"
            >
              {submitting ? 'Booking...' : 'Confirm Booking'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}