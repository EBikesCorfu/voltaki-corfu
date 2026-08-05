import { useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import logo from '../assets/voltaki_logo.png'

function scrollToBikes(e) {
  e.preventDefault()
  document.getElementById('bikes')?.scrollIntoView({ behavior: 'smooth' })
}

export default function Header() {
  const navigate = useNavigate()
  const clickCount = useRef(0)
  const clickTimer = useRef(null)

  function handleLogoClick() {
    clickCount.current += 1

    if (clickCount.current === 3) {
      clearTimeout(clickTimer.current)
      clickCount.current = 0
      navigate('/admin/login')
      return
    }

    clearTimeout(clickTimer.current)
    clickTimer.current = setTimeout(() => {
      if (clickCount.current === 1) {
        navigate('/')
      }
      clickCount.current = 0
    }, 500)
  }

  return (
    <header className="sticky top-0 z-50 bg-black border-b border-orange-500/30">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        <div
          onClick={handleLogoClick}
          className="flex items-center gap-3 cursor-pointer select-none"
        >
          <img src={logo} alt="Voltaki E-Bikes Corfu" className="h-10 w-10 object-contain" />
          <span className="text-xl sm:text-2xl font-bold tracking-wide">
            <span className="text-white">VOLTAKI</span>{' '}
            <span className="text-orange-500">E-BIKES</span>{' '}
            <span className="text-white">CORFU</span>
          </span>
        </div>
        <button
          onClick={scrollToBikes}
          className="hidden sm:inline-block border border-orange-500 text-orange-500 hover:bg-orange-500 hover:text-black transition-colors px-4 py-2 rounded text-sm font-semibold"
        >
          Browse Bikes
        </button>
      </div>
    </header>
  )
}