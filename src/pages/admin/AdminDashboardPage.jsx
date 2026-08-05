import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { clearAdminToken } from '../../lib/adminAuth'
import BikeTypesPanel from './BikeTypesPanel'
import BookingsPanel from './BookingPanel'

export default function AdminDashboardPage() {
  const navigate = useNavigate()
  const [tab, setTab] = useState('bikes')

  function handleLogout() {
    clearAdminToken()
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-white">
      <header className="bg-black border-b border-orange-500/30 py-4 px-6 flex items-center justify-between">
        <h1 className="text-white font-bold text-lg"><span className="text-orange-500">Admin</span> Dashboard</h1>
        <button onClick={handleLogout} className="text-gray-400 hover:text-white text-sm">Log Out</button>
      </header>

      <div className="max-w-4xl mx-auto px-6 pt-6 flex gap-4 border-b border-gray-200">
        <button onClick={() => setTab('bikes')}
          className={`pb-3 px-2 font-semibold ${tab === 'bikes' ? 'text-orange-600 border-b-2 border-orange-500' : 'text-gray-400'}`}>
          Bikes
        </button>
        <button onClick={() => setTab('bookings')}
          className={`pb-3 px-2 font-semibold ${tab === 'bookings' ? 'text-orange-600 border-b-2 border-orange-500' : 'text-gray-400'}`}>
          Bookings
        </button>
      </div>

      <main className="max-w-4xl mx-auto px-6 py-8">
        {tab === 'bikes' ? <BikeTypesPanel /> : <BookingsPanel />}
      </main>
    </div>
  )
}