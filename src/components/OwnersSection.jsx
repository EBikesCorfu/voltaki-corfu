import spyrosPhoto from '../assets/Spyros.png'
import ThanasisPhoto from '../assets/Thanasis.png'
import ThomasPhoto from '../assets/Thomas.png'

const OWNERS = [
  { name: 'Thomas', role: '', whatsapp: '306982123959', photo: ThomasPhoto },
  { name: 'Spyros', role: '', whatsapp: '306981806462', photo: spyrosPhoto },
  { name: 'Thanasis', role: '', whatsapp: '306934070544', photo: ThanasisPhoto },
]

export default function OwnersSection() {
  return (
    <section id="owners" className="bg-white py-16 border-t border-gray-200">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-black">Meet the Team</h2>
          <div className="w-16 h-1 bg-orange-500 mx-auto mt-4 rounded-full" />
          <p className="text-gray-500 mt-4 max-w-xl mx-auto">
            A family-run business based right here on Corfu. Reach out any time.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          {OWNERS.map((owner) => (
            <div key={owner.name} className="text-center">
              <div className="w-32 h-32 rounded-full bg-gray-100 mx-auto mb-4 overflow-hidden border-2 border-orange-500/30">
                {owner.photo ? (
                  <img src={owner.photo} alt={owner.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
                    Photo
                  </div>
                )}
              </div>
              <h3 className="font-semibold text-black">{owner.name}</h3>
              <p className="text-gray-500 text-sm mb-3">{owner.role}</p>
              
                <a href={`https://wa.me/${owner.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm border border-orange-500 text-orange-600 hover:bg-orange-500 hover:text-black transition-colors px-4 py-1.5 rounded-full"
              >
                WhatsApp
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}