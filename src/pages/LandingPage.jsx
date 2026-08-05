import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Header from '../components/Header'
import { fetchBikeTypes } from '../lib/api'

const TRUST_BADGES = [
  { title: 'Local Corfu Experts', desc: 'Family-run, based right here on the island.' },
  { title: 'Free Helmet & Lock', desc: 'Included with every rental, no hidden fees.' },
  { title: 'Flexible Cancellation', desc: 'Plans change — we make it easy.' },
  { title: 'Premium E-Bikes', desc: 'Well-maintained, top-condition fleet.' },
]

export default function LandingPage() {
  const [bikes, setBikes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchBikeTypes()
      .then(setBikes)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="min-h-screen bg-white">
      <Header />

      {/* HERO — black, matches header, orange glow accents */}
      <section className="relative bg-black text-white overflow-hidden">
        <div
          className="absolute inset-0 opacity-40"
          style={{
            background:
              'radial-gradient(circle at 20% 30%, rgba(249,115,22,0.35), transparent 50%), radial-gradient(circle at 80% 70%, rgba(249,115,22,0.25), transparent 50%)',
          }}
        />
        <div className="relative max-w-6xl mx-auto px-6 py-24 sm:py-32 text-center">
          <p className="text-orange-400 uppercase tracking-[0.2em] text-sm font-semibold mb-4">
            Premium E-Bike Experiences
          </p>
          <h1 className="text-4xl sm:text-6xl font-bold leading-tight">
            Explore Corfu <span className="text-orange-500">Effortlessly</span>
          </h1>
          <p className="text-gray-300 mt-6 max-w-xl mx-auto text-lg">
            Skip the hills. Rent a premium electric bike and discover the island your way —
            book online in minutes.
          </p>
          
            <button
              onClick={() => document.getElementById('bikes')?.scrollIntoView({ behavior: 'smooth' })}
              className="inline-block mt-8 bg-orange-500 hover:bg-orange-600 text-black font-bold px-8 py-3 rounded transition-colors"
            >
              Browse Our Bikes
            </button>
        </div>
      </section>

      {/* TRUST STRIP — white, breaks up the black */}
      <section className="bg-white py-10 border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-2 sm:grid-cols-4 gap-6">
          {TRUST_BADGES.map((badge) => (
            <div key={badge.title} className="text-center">
              <div className="w-10 h-10 rounded-full bg-orange-500/10 border border-orange-500 flex items-center justify-center mx-auto mb-2">
                <span className="w-2.5 h-2.5 rounded-full bg-orange-500" />
              </div>
              <h3 className="text-black font-semibold text-sm">{badge.title}</h3>
              <p className="text-gray-500 text-xs mt-1">{badge.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* BIKE GRID — white background, cards pop with black text + orange accents */}
      <main id="bikes" className="bg-white">
        <div className="max-w-6xl mx-auto px-6 py-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-black">Rent The Bike That's Right For You</h2>
            <div className="w-16 h-1 bg-orange-500 mx-auto mt-4 rounded-full" />
          </div>

          {loading && <p className="text-center text-gray-500">Loading bikes...</p>}
          {error && <p className="text-center text-red-500">{error}</p>}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {bikes.map((bike) => (
              <Link
                key={bike.id}
                to={`/book/${bike.id}`}
                className="group bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm hover:shadow-lg hover:border-orange-500 transition-all"
              >
                <div className="aspect-video bg-gray-100 overflow-hidden">
                  {bike.image_url ? (
                    <img
                      src={bike.image_url}
                      alt={bike.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      No image
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <h3 className="text-xl font-semibold text-black">{bike.name}</h3>
                  <p className="text-gray-500 text-sm mt-1 line-clamp-2">{bike.description}</p>
                  {bike.price_from && (
                    <p className="text-orange-600 font-bold mt-3">
                      From €{bike.price_from}/day
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </main>

      {/* WHY CHOOSE US — black again, for rhythm */}
      <section className="bg-black text-white py-16">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold">
            Ride Like a <span className="text-orange-500">Local</span>
          </h2>
          <p className="text-gray-400 mt-4 max-w-xl mx-auto">
            No crowded tour buses, no rigid schedules — just you, an e-bike, and the island at
            your own pace.
          </p>
        </div>
      </section>

      {/* FOOTER — black/orange, matches header */}
      <footer className="bg-black border-t border-orange-500/20 py-8">
        <div className="max-w-6xl mx-auto px-6 text-center text-gray-400 text-sm">
          <p>
            <span className="text-white">VOLTAKI</span>{' '}
            <span className="text-orange-500">E-BIKES</span>{' '}
            <span className="text-white">CORFU</span>
          </p>
          <p className="mt-2">&copy; {new Date().getFullYear()} Voltaki E-Bikes Corfu. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}