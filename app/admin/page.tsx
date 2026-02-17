'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function AdminDashboard() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)
  const [restaurant, setRestaurant] = useState<any>(null)
  const [reservations, setReservations] = useState<any[]>([])

  useEffect(() => {
    const fetchData = async () => {
      // 1. Verifica Usuário
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
        return
      }
      setUser(user)

      // 2. Busca Restaurante
      const { data: restaurantData, error } = await supabase
        .from('restaurants')
        .select('*')
        .eq('owner_id', user.id)
        .single()

      if (error || !restaurantData) {
        setLoading(false)
        return
      }
      setRestaurant(restaurantData)

      // 3. Busca Reservas
      const { data: reservationsData } = await supabase
        .from('reservations')
        .select('*')
        .eq('restaurant_id', restaurantData.id)
        .order('created_at', { ascending: false })

      setReservations(reservationsData || [])
      setLoading(false)
    }

    fetchData()
  }, [router])

  const handleStatusChange = async (id: string, newStatus: string) => {
    await supabase.from('reservations').update({ status: newStatus }).eq('id', id)
    setReservations(prev => prev.map(res => res.id === id ? { ...res, status: newStatus } : res))
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  if (loading) return <div className="flex h-screen items-center justify-center">Carregando painel...</div>

  if (!restaurant) return (
    <div className="p-10 text-center">
      <h1 className="font-bold">Usuário sem Restaurante</h1>
      <p>Peça ao administrador para vincular seu usuário a um restaurante.</p>
      <button onClick={handleLogout} className="mt-4 text-red-600 underline">Sair</button>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-5xl mx-auto">
        
        {/* --- CABEÇALHO --- */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Painel: {restaurant.name}</h1>
            <p className="text-gray-500">Bem-vindo(a), {user.email}</p>
          </div>
          <button 
            onClick={handleLogout}
            className="text-sm text-red-600 font-semibold hover:bg-red-50 px-3 py-1 rounded transition"
          >
            Sair da conta
          </button>
        </div>

        {/* --- BOTÕES DE AÇÃO RÁPIDA (NOVOS!) --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          {/* Botão Cardápio */}
          <button 
            onClick={() => router.push('/admin/menu')}
            className="flex items-center justify-center gap-3 bg-black text-white p-6 rounded-xl shadow-lg hover:bg-gray-800 transition transform hover:-translate-y-1"
          >
            <span className="text-2xl">🍽️</span>
            <div className="text-left">
              <span className="block font-bold text-lg">Editar Cardápio</span>
              <span className="text-gray-400 text-sm">Adicionar pratos e preços</span>
            </div>
          </button>

          {/* Botão Ver Site */}
          <button 
            onClick={() => window.open(`/${restaurant.slug}`, '_blank')}
            className="flex items-center justify-center gap-3 bg-white text-gray-800 p-6 rounded-xl shadow-md border hover:bg-gray-50 transition transform hover:-translate-y-1"
          >
            <span className="text-2xl">👀</span>
            <div className="text-left">
              <span className="block font-bold text-lg">Ver meu Site</span>
              <span className="text-gray-500 text-sm">Visualizar como cliente</span>
            </div>
          </button>
        </div>

        {/* --- LISTA DE RESERVAS --- */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-6 border-b bg-gray-50 flex justify-between items-center">
            <h2 className="text-xl font-bold text-gray-800">Reservas Recebidas</h2>
            <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2 py-1 rounded-full">
              {reservations.filter(r => r.status === 'pending').length} pendentes
            </span>
          </div>

          {reservations.length === 0 ? (
            <div className="p-12 text-center text-gray-400">Nenhuma reserva por enquanto.</div>
          ) : (
            <div className="divide-y divide-gray-100">
              {reservations.map((res) => (
                <div key={res.id} className="p-6 hover:bg-gray-50 transition flex flex-col md:flex-row justify-between items-center gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-bold text-lg">{res.name}</h3>
                      <span className={`text-xs px-2 py-1 rounded-full font-bold uppercase ${
                        res.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                        res.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {res.status === 'pending' ? 'Pendente' : 
                         res.status === 'confirmed' ? 'Confirmada' : 'Cancelada'}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">
                      📅 {res.date} às {res.time.slice(0,5)} • 👥 {res.people} pessoas
                    </p>
                    <p className="text-xs text-gray-400 mt-1">📞 {res.phone}</p>
                  </div>

                  {res.status === 'pending' && (
                    <div className="flex gap-2">
                      <button onClick={() => handleStatusChange(res.id, 'cancelled')} className="px-4 py-2 border border-red-200 text-red-600 rounded-lg hover:bg-red-50 text-sm font-bold">Recusar</button>
                      <button onClick={() => handleStatusChange(res.id, 'confirmed')} className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-bold shadow-sm">Confirmar</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  )
}