'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function MenuManager() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [restaurant, setRestaurant] = useState<any>(null)
  const [categories, setCategories] = useState<any[]>([])
  
  // Estados do Modal
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false) // Novo estado para loading da imagem
  
  const [newItem, setNewItem] = useState({
    name: '',
    description: '',
    price: '',
    image_url: ''
  })

  // --- CARREGAR DADOS ---
  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return router.push('/login')

    const { data: rest } = await supabase
      .from('restaurants')
      .select('id, name')
      .eq('owner_id', user.id)
      .single()

    if (rest) {
      setRestaurant(rest)
      const { data: cats } = await supabase
        .from('menu_categories')
        .select('*, menu_items(*)')
        .eq('restaurant_id', rest.id)
        .order('rank')
      
      setCategories(cats || [])
    }
    setLoading(false)
  }

  // --- AÇÕES ---

  const handleCreateCategory = async () => {
    const name = window.prompt("Nome da nova categoria (ex: Sobremesas):")
    if (!name) return

    await supabase.from('menu_categories').insert([{ 
        restaurant_id: restaurant.id, 
        name: name,
        rank: categories.length + 1
      }])
    fetchData()
  }

  const handleDeleteItem = async (itemId: string) => {
    if (!confirm("Tem certeza que quer apagar?")) return
    await supabase.from('menu_items').delete().eq('id', itemId)
    fetchData()
  }

  // --- UPLOAD DE IMAGEM (A Mágica Nova) ---
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return

    const file = e.target.files[0]
    setUploading(true)

    // 1. Cria um nome único para o arquivo (evita duplicatas)
    const fileExt = file.name.split('.').pop()
    const fileName = `${Date.now()}.${fileExt}`
    const filePath = `${restaurant.id}/${fileName}` // Organiza por pasta do restaurante

    // 2. Faz o upload para o Supabase Storage
    const { error: uploadError } = await supabase.storage
      .from('menu-images')
      .upload(filePath, file)

    if (uploadError) {
      alert('Erro ao enviar imagem: ' + uploadError.message)
      setUploading(false)
      return
    }

    // 3. Pega a URL pública
    const { data: { publicUrl } } = supabase.storage
      .from('menu-images')
      .getPublicUrl(filePath)

    // 4. Salva a URL no estado do formulário
    setNewItem({ ...newItem, image_url: publicUrl })
    setUploading(false)
  }

  const handleCreateItem = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedCategoryId) return

    await supabase.from('menu_items').insert([{
      category_id: selectedCategoryId,
      name: newItem.name,
      description: newItem.description,
      price: parseFloat(newItem.price),
      image_url: newItem.image_url || null
    }])

    setIsModalOpen(false)
    setNewItem({ name: '', description: '', price: '', image_url: '' })
    fetchData()
  }

  if (loading) return <div className="p-10 text-center">Carregando menu...</div>

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        
        <div className="flex justify-between items-center mb-8">
          <div>
            <button onClick={() => router.push('/admin')} className="text-sm text-gray-500 hover:underline mb-1">
              ← Voltar ao Dashboard
            </button>
            <h1 className="text-3xl font-bold">Gerir Cardápio</h1>
          </div>
          <button onClick={handleCreateCategory} className="bg-black text-white px-4 py-2 rounded-lg hover:bg-gray-800">
            + Nova Categoria
          </button>
        </div>

        <div className="space-y-8">
          {categories.map((cat) => (
            <div key={cat.id} className="bg-white p-6 rounded-xl shadow-sm border">
              <div className="flex justify-between items-center mb-4 border-b pb-2">
                <h2 className="text-xl font-bold text-gray-800">{cat.name}</h2>
                <button 
                  onClick={() => { setSelectedCategoryId(cat.id); setIsModalOpen(true) }}
                  className="text-sm text-blue-600 font-medium hover:bg-blue-50 px-3 py-1 rounded"
                >
                  + Adicionar Prato
                </button>
              </div>

              <div className="grid gap-3">
                {cat.menu_items.map((item: any) => (
                  <div key={item.id} className="flex justify-between items-center bg-gray-50 p-3 rounded-lg border">
                    <div className="flex gap-3 items-center">
                       {item.image_url ? (
                         <img src={item.image_url} className="w-12 h-12 rounded object-cover bg-gray-200" />
                       ) : (
                         <div className="w-12 h-12 rounded bg-gray-200 flex items-center justify-center text-xs text-gray-400">Sem foto</div>
                       )}
                       <div>
                          <p className="font-semibold">{item.name}</p>
                          <p className="text-xs text-gray-500">€ {item.price}</p>
                       </div>
                    </div>
                    <button onClick={() => handleDeleteItem(item.id)} className="text-red-500 hover:text-red-700 text-sm px-2">🗑️</button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* MODAL DE NOVO PRATO */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-2xl">
              <h2 className="text-xl font-bold mb-4">Novo Prato</h2>
              <form onSubmit={handleCreateItem} className="space-y-3">
                
                <div>
                  <label className="text-sm font-medium">Nome</label>
                  <input required className="w-full border p-2 rounded" 
                    value={newItem.name} onChange={e => setNewItem({...newItem, name: e.target.value})} 
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium">Descrição</label>
                  <textarea className="w-full border p-2 rounded" rows={2}
                    value={newItem.description} onChange={e => setNewItem({...newItem, description: e.target.value})} 
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-sm font-medium">Preço (€)</label>
                    <input required type="number" step="0.01" className="w-full border p-2 rounded" 
                      value={newItem.price} onChange={e => setNewItem({...newItem, price: e.target.value})} 
                    />
                  </div>
                  
                  {/* CAMPO DE UPLOAD DE IMAGEM */}
                  <div>
                    <label className="text-sm font-medium">Foto</label>
                    <div className="border border-gray-300 rounded p-1 relative">
                      <input 
                        type="file" 
                        accept="image/*"
                        disabled={uploading}
                        onChange={handleImageUpload}
                        className="w-full text-xs file:mr-2 file:py-1 file:px-2 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-violet-50 file:text-violet-700 hover:file:bg-violet-100"
                      />
                      {uploading && <span className="absolute right-2 top-2 text-xs text-blue-600 font-bold">Enviando...</span>}
                    </div>
                    
                    {/* Preview da imagem se já tiver feito upload */}
                    {newItem.image_url && (
                      <div className="mt-2 relative w-full h-24 bg-gray-100 rounded overflow-hidden">
                        <img src={newItem.image_url} className="w-full h-full object-cover" />
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex gap-2 mt-4 pt-2">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-2 bg-gray-200 rounded">Cancelar</button>
                  <button disabled={uploading} type="submit" className="flex-1 py-2 bg-black text-white rounded disabled:opacity-50">Salvar</button>
                </div>

              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}