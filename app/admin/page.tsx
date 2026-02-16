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
      // 1. Verifica Usuário Logado no Navegador
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        router.push('/login')
        return
      }
      setUser(user)

      // 2. Busca o Restaurante do Dono
      const { data: restaurantData, error: restError } = await supabase
        .from('restaurants')
        .select('*')
        .eq('owner_id', user.id)
        .single()

      if (restError || !restaurantData) {
        setLoading(false)
        return // Tem usuário, mas não tem restaurante vinculado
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

  // --- Funções de Ação ---
  const handleStatusChange = async (id: string, newStatus: string) => {
    // Atualiza no banco
    await supabase
      .from('reservations')
      .update({ status: newStatus })
      .eq('id', id)
    
    // Atualiza na tela imediatamente (sem recarregar)
    setReservations(prev => 
      prev.map(res => res.id === id ? { ...res, status: newStatus } : res)
    )
  }

  // --- RENDERIZAÇÃO ---

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Carregando painel...</div>
  }

  if (!restaurant) {
    return (
      <div className="p-10 text-center">
        <h1 className="text-xl font-bold">Usuário sem Restaurante</h1>
        <p>Este usuário ({user?.email}) não está vinculado a nenhum restaurante no banco de dados.</p>
        <p className="text-sm text-gray-500 mt-2">Dica: Vá no Supabase e coloque o ID deste usuário na coluna 'owner_id' da tabela restaurants.</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Painel: {restaurant.name}</h1>
            <p className="text-gray-500">Gerencie suas reservas</p>
          </div>
          <div className="text-sm bg-white px-4 py-2 rounded-lg shadow-sm border">
            👤 {user.email}
            <button 
              onClick={async () => { await supabase.auth.signOut(); router.push('/login') }}
              className="ml-4 text-red-600 font-bold hover:underline"
            >
              Sair
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200">
          <div className="p-6 border-b bg-gray-50">
            <h2 className="text-xl font-semibold text-gray-800">Últimas Reservas</h2>
          </div>

          {reservations.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
              Nenhuma reserva recebida ainda.
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {reservations.map((res) => (
                <div key={res.id} className="p-6 hover:bg-gray-50 transition-colors flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  
                  {/* Info do Cliente */}
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-bold text-lg text-gray-900">{res.name}</h3>
                      <span className={`text-xs px-2 py-1 rounded-full font-medium border ${
                        res.status === 'pending' ? 'bg-yellow-100 text-yellow-800 border-yellow-200' :
                        res.status === 'confirmed' ? 'bg-green-100 text-green-800 border-green-200' :
                        'bg-red-100 text-red-800 border-red-200'
                      }`}>
                        {res.status === 'pending' ? 'Pendente' : 
                         res.status === 'confirmed' ? 'Confirmada' : 'Cancelada'}
                      </span>
                    </div>
                    <div className="text-gray-600 text-sm space-y-1">
                      <p>📅 {res.date} às {res.time.slice(0, 5)}</p>
                      <p>👥 {res.people} pessoas</p>
                      <p>📞 {res.phone}</p>
                    </div>
                  </div>

                  {/* Botões de Ação */}
                  {res.status === 'pending' && (
                    <div className="flex gap-3 w-full md:w-auto">
                      <button 
                        onClick={() => handleStatusChange(res.id, 'cancelled')}
                        className="flex-1 md:flex-none px-4 py-2 bg-white border border-red-200 text-red-700 rounded-lg text-sm font-medium hover:bg-red-50 transition"
                      >
                        Recusar
                      </button>
                      <button 
                        onClick={() => handleStatusChange(res.id, 'confirmed')}
                        className="flex-1 md:flex-none px-4 py-2 bg-black text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition shadow-sm"
                      >
                        Confirmar
                      </button>
                    </div>
                  )}
                  
                  {res.status !== 'pending' && (
                     <div className="text-sm text-gray-400 italic">
                        Processado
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