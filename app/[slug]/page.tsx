import { supabase } from '@/lib/supabase'
import { notFound } from 'next/navigation'
import RestaurantFooter from '@/components/RestaurantFooter'
import MenuGrid from '@/components/MenuGrid'
import ReservationForm from '@/components/ReservationForm'

export default async function RestaurantPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params

  // 1. Busca Restaurante
  const { data: restaurant } = await supabase
    .from('restaurants')
    .select('*')
    .eq('slug', slug)
    .single()

  if (!restaurant) notFound()

  // 2. Busca Categorias e Itens
  const { data: categories } = await supabase
    .from('menu_categories')
    .select('*, menu_items(*)')
    .eq('restaurant_id', restaurant.id)
    .order('rank')

  // 3. Filtra o Menu do Dia
  // CORREÇÃO AQUI: Adicionamos ": any" para o TypeScript parar de reclamar
  let dailySpecial: any = null;
  
  categories?.forEach((cat: any) => {
    const found = cat.menu_items.find((item: any) => item.is_daily_special === true);
    if (found) dailySpecial = found;
  });

  return (
    <div className="min-h-screen bg-white">
      
      {/* --- HERO / HEADER --- */}
      <header 
        className="relative h-[400px] flex flex-col items-center justify-center text-center p-6 bg-cover bg-center"
        style={{ 
          backgroundColor: restaurant.primary_color || '#000',
          backgroundImage: restaurant.cover_image_url ? `url('${restaurant.cover_image_url}')` : undefined 
        }}
      >
        <div className="absolute inset-0 bg-black/50"></div>

        <div className="relative z-10 text-white max-w-2xl">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">{restaurant.name}</h1>
          <p className="text-lg opacity-90 mb-8">{restaurant.description || "Restaurante tradicional português."}</p>
          
          <div className="flex justify-center">
             <ReservationForm restaurantId={restaurant.id} />
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-6">
        
        {/* --- MENU DO DIA (Se existir) --- */}
        {dailySpecial && (
          <section className="mt-8 mb-12">
            <h2 className="flex items-center gap-2 text-xl font-bold text-gray-800 mb-4">
              🔥 Menu do Dia
            </h2>
            <div className="bg-white p-6 rounded-2xl shadow-md border border-orange-100 flex flex-col md:flex-row gap-6 items-center">
               <div className="w-full md:w-1/2 h-48 bg-gray-200 rounded-xl overflow-hidden shadow-inner shrink-0">
                  {dailySpecial.image_url ? (
                    <img src={dailySpecial.image_url} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">Sem foto</div>
                  )}
               </div>
               <div className="flex-1 text-center md:text-left w-full">
                  <h3 className="text-2xl font-bold text-gray-900">{dailySpecial.name}</h3>
                  <p className="text-gray-600 mt-2 mb-4">{dailySpecial.description}</p>
                  <p className="text-3xl font-bold text-orange-600">€ {dailySpecial.price.toFixed(2)}</p>
               </div>
            </div>
          </section>
        )}

        {/* --- GRID DO MENU COMPLETO --- */}
        <MenuGrid categories={categories || []} />

      </main>

      {/* --- FOOTER --- */}
      <RestaurantFooter restaurant={restaurant} />
    </div>
  )
}