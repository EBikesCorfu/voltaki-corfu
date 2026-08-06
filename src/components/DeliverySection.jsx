const FEATURES = [
  'High quality & well-maintained e-bikes',
  'Perfect for beaches, villages & adventures',
  'Discover hidden gems & stunning views',
  'Local support & friendly service',
  'Make the most of your time in Corfu!',
]

export default function DeliverySection() {
  return (
    <section className="bg-black text-white py-16 border-t border-orange-500/20">
      <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-2 gap-10 items-center">
        <div>
          <h2 className="text-2xl font-bold mb-4">
            Why Rent With <span className="text-orange-500">Voltaki</span>?
          </h2>
          <ul className="space-y-2">
            {FEATURES.map((f) => (
              <li key={f} className="flex items-start gap-2 text-gray-300">
                <span className="text-orange-500 mt-0.5">&#10003;</span>
                {f}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-neutral-900 border border-orange-500/30 rounded-lg p-6 text-center">
          <h3 className="text-orange-500 font-bold text-xl mb-2">Delivery Available</h3>
          <p className="text-gray-300 mb-4">Across Corfu - at your location!</p>

          <div className="rounded overflow-hidden border border-orange-500/20">
            <iframe
                src="https://www.google.com/maps/d/u/0/embed?mid=1T6gqRijOqLc65RnieL94xxa_DuJUZ24&ehbc=2E312F&noprof=1"
                width="100%"
                height="300"
                style={{ border: 0 }}
                loading="lazy"
                title="Voltaki delivery areas"
            />
            </div>

            <p className="text-gray-400 text-sm mt-3">
                Don't see your area?{' '}
                <button
                    type="button"
                    onClick={() => document.getElementById('owners')?.scrollIntoView({ behavior: 'smooth' })}
                    className="text-orange-400 hover:text-orange-300 underline"
                >
                    Message us on WhatsApp!
                </button>{' '}
                 Delivery may still be available depending on availability.
            </p>
        </div>
      </div>
    </section>
  )
}