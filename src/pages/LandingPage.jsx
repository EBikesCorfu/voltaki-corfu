import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Header from '../components/Header'
import { fetchBikeTypes } from '../lib/api'
import OwnersSection from '../components/OwnersSection'
import DeliverySection from '../components/DeliverySection'
import heroImg from '../assets/hero.jpeg'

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

      {/* HERO */}
      <section className="relative bg-black text-white overflow-hidden">
        {/* Background photo — full bleed, unblurred everywhere */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${heroImg})` }}
        />
        {/* Dark wash so white text stays readable even outside the blur panel */}
        <div className="absolute inset-0 bg-black/30" />

        <div className="relative max-w-6xl mx-auto px-6 py-24 sm:py-32 text-center">
          {/* The blurred panel — sized to just the text block, not the full hero */}
          <div className="absolute inset-x-4 sm:inset-x-16 top-8 bottom-8 rounded-2xl bg-black/40 backdrop-blur-md -z-10" />

          <p className="text-orange-400 uppercase tracking-[0.2em] text-sm font-semibold mb-4">
            Premium E-Bike Experiences
          </p>
          <h1 className="text-4xl sm:text-6xl font-bold leading-tight">
            Explore Corfu <span className="text-orange-500">Effortlessly</span>
          </h1>
          <p className="text-gray-200 mt-6 max-w-xl mx-auto text-lg">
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

      {/* TRUST STRIP */}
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

      {/* BIKE GRID */}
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
      
      <OwnersSection />

      <section className="bg-black text-white py-16">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold">
            Ride Like a <span className="text-orange-500">Local</span>
          </h2>
          <p className="text-gray-400 mt-4 max-w-xl mx-auto">
            No crowded tour buses, no rigid schedules. Just you, an e-bike, and the island at
            your own pace. For advice on beautiful routes, get in contact and check out our Instagram page.
          </p>
          
            <a href="https://instagram.com/YOUR_HANDLE_HERE"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 mt-6 border border-orange-500 text-orange-500 hover:bg-orange-500 hover:text-black transition-colors px-5 py-2.5 rounded-full text-sm font-semibold"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
            </svg>
            Follow us on Instagram
          </a>
        </div>
      </section>

      <DeliverySection />

      {/* FOOTER — */}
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