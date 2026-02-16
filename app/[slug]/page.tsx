import { supabase } from '@/lib/supabase'
import { notFound } from 'next/navigation'
import RestaurantHeader from '@/components/RestaurantHeader'
import MenuSection from '@/components/MenuSection'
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

    if (!restaurant) return notFound()

    // 2. Busca Menu
    const { data: menu } = await supabase
        .from('menu_categories')
        .select('id, name, menu_items(id, name, description, price, image_url)')
        .eq('restaurant_id', restaurant.id)
        .order('rank')

    // 3. Renderiza Limpo
    return (
        <div className="min-h-screen bg-gray-50 pb-20">

            <RestaurantHeader
                name={restaurant.name}
                description={restaurant.description}
                color={restaurant.primary_color || '#000'}
                logo={restaurant.logo_url}
            />

            <main className="max-w-3xl mx-auto p-4 -mt-4 relative z-20">

                {(!menu || menu.length === 0) && (
                    <div className="bg-white p-6 rounded-lg text-center text-gray-500 shadow-sm">
                        Cardápio vazio.
                    </div>
                )}

                {menu?.map((category: any) => (
                    <MenuSection
                        key={category.id}
                        title={category.name}
                        items={category.menu_items}
                    />
                ))}
                <div className="mt-12 mb-24 flex justify-center">
                    <ReservationForm restaurantId={restaurant.id} />
                </div>

            </main>
        </div>
    )
}