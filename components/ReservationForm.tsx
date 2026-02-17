'use client' // Importante: Isso torna o componente interativo

import { useState } from 'react'
import { supabase } from '@/lib/supabase'

interface Props {
  restaurantId: string
}

export default function ReservationForm({ restaurantId }: Props) {
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  // Estados do formulário
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    date: '',
    time: '',
    people: 2
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    // Enviar para o Supabase
    const { error } = await supabase
      .from('reservations')
      .insert([
        {
          restaurant_id: restaurantId,
          name: formData.name,
          phone: formData.phone,
          date: formData.date,
          time: formData.time,
          people: formData.people,
          status: 'pending' // Começa como pendente
        }
      ])

    setLoading(false)

    if (error) {
      alert('Erro ao reservar: ' + error.message)
    } else {
      setSuccess(true)
      // Limpar formulário após 2 segundos e fechar
      setTimeout(() => {
        setSuccess(false)
        setIsOpen(false)
        setFormData({ ...formData, name: '', phone: '' })
      }, 2000)
    }
  }

  return (
    <>
      {/* O Botão agora é 'livre'. 
         Quem decide a posição dele é a página principal (o Header).
         Mudamos a cor para Laranja (orange-600) e arredondamos (rounded-full) para ficar igual à foto.
      */}
      <button
        onClick={() => setIsOpen(true)}
        className="bg-orange-600 text-white font-bold py-3 px-8 rounded-full shadow-lg hover:bg-orange-700 transition-all flex items-center gap-2 transform hover:scale-105"
      >
        📅 Fazer Reserva
      </button>

      {/* --- MODAL (Janela que abre) - Esta parte continua igual --- */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl relative animate-in fade-in zoom-in duration-200">
            
            <button 
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>

            <h2 className="text-2xl font-bold mb-1 text-gray-900">Fazer Reserva</h2>
            <p className="text-gray-500 text-sm mb-6">Preencha para solicitar sua mesa.</p>

            {success ? (
              <div className="bg-green-50 text-green-700 p-4 rounded-xl text-center border border-green-200">
                ✅ <strong>Pedido enviado!</strong><br/>
                O restaurante confirmará em breve.
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Seu Nome</label>
                  <input 
                    required
                    type="text" 
                    className="w-full mt-1 p-3 border rounded-lg bg-gray-50 focus:bg-white focus:ring-2 focus:ring-orange-500 outline-none transition"
                    placeholder="Ex: Ana Silva"
                    onChange={e => setFormData({...formData, name: e.target.value})}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Data</label>
                    <input 
                      required
                      type="date" 
                      className="w-full mt-1 p-3 border rounded-lg bg-gray-50 focus:ring-orange-500 focus:ring-2 outline-none"
                      onChange={e => setFormData({...formData, date: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Hora</label>
                    <input 
                      required
                      type="time" 
                      className="w-full mt-1 p-3 border rounded-lg bg-gray-50 focus:ring-orange-500 focus:ring-2 outline-none"
                      onChange={e => setFormData({...formData, time: e.target.value})}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Pessoas</label>
                    <select 
                      className="w-ful l mt-1 p-3 border rounded-lg bg-gray-50 focus:ring-orange-500 focus:ring-2 outline-none"
                      onChange={e => setFormData({...formData, people: Number(e.target.value)})}
                    >
                      {[1,2,3,4,5,6,8,10].map(n => <option key={n} value={n}>{n} pessoas</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Telemóvel</label>
                    <input 
                      required
                      type="tel" 
                      placeholder="912 345 678"
                      className="w-full mt-1 p-3 border rounded-lg bg-gray-50 focus:ring-orange-500 focus:ring-2 outline-none"
                      onChange={e => setFormData({...formData, phone: e.target.value})}
                    />
                  </div>
                </div>

                <button 
                  disabled={loading}
                  type="submit" 
                  className="w-full bg-orange-600 text-white font-bold py-3 rounded-xl hover:bg-orange-700 disabled:opacity-50 mt-2 transition-colors"
                >
                  {loading ? 'Enviando...' : 'Confirmar Reserva'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  )
}