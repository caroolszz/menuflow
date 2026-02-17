import React from 'react'

export default function RestaurantFooter({ restaurant }: { restaurant: any }) {
  return (
    <footer className="bg-gray-50 py-12 border-t mt-12">
      <div className="max-w-4xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Coluna de Contactos */}
          <div>
            <h3 className="font-bold text-lg mb-6 text-gray-900">Contactos</h3>
            <ul className="space-y-4 text-sm text-gray-600">
              <li className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center">📞</span>
                <div>
                  <p className="font-bold text-gray-900">Telefone</p>
                  <p>{restaurant.phone || "+351 232 000 000"}</p>
                </div>
              </li>
              <li className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center">✉️</span>
                <div>
                  <p className="font-bold text-gray-900">Email</p>
                  <p>contacto@{restaurant.slug}.pt</p>
                </div>
              </li>
              <li className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center">📍</span>
                <div>
                  <p className="font-bold text-gray-900">Morada</p>
                  <p>Rua Direita, 45, 3500-123 Viseu</p>
                </div>
              </li>
              <li className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center">🕒</span>
                <div>
                  <p className="font-bold text-gray-900">Horário</p>
                  <p>Seg-Sáb: 12:00-15:00, 19:00-22:30 | Dom: Fechado</p>
                </div>
              </li>
            </ul>
          </div>

          {/* Coluna de Localização (Mapa) */}
          <div>
            <h3 className="font-bold text-lg mb-6 text-gray-900">Localização</h3>
            {/* Placeholder do Mapa igual à imagem */}
            <div className="w-full h-48 bg-gray-200 rounded-xl flex items-center justify-center text-gray-400">
               <div className="text-center">
                 <span className="text-3xl">📍</span>
                 <p className="text-xs mt-2">Mapa Integrado via Google Maps</p>
               </div>
            </div>
          </div>

        </div>
        
        <div className="mt-12 pt-8 border-t text-center text-xs text-gray-400">
          © 2026 {restaurant.name}. Todos os direitos reservados.
        </div>
      </div>
    </footer>
  )
}