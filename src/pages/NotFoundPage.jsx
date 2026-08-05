import { Link } from 'react-router-dom'
import Header from '../components/Header'

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-white">
      <Header />
      <div className="flex flex-col items-center justify-center px-6 py-24 text-center">
        <h1 className="text-4xl font-bold text-black mb-3">Page Not Found</h1>
        <p className="text-gray-500 mb-6">
          We couldn't find what you're looking for. Maybe the bike moved on.
        </p>
        <Link
          to="/"
          className="bg-orange-500 hover:bg-orange-600 text-black font-bold px-6 py-3 rounded transition-colors"
        >
          Back to Voltaki E-Bikes
        </Link>
      </div>
    </div>
  )
}