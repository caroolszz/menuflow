'use client'

import { useState } from 'react'

export default function MenuGrid({ categories }: { categories: any[] }) {
  const [activeFilter, setActiveFilter] = useState('Todos')

  return (
    <div className="mt-12">
      <h2 className="text-xl font-bold mb-4 text-gray-800">Menu Completo</h2>
      
      {/* --- Filtros (Botões) --- */}
      <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-hide mb-6">
        <button
          onClick={() => setActiveFilter('Todos')}
          className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
            activeFilter === 'Todos' 
              ? 'bg-orange-500 text-white' 
              : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
          }`}
        >
          Todos
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveFilter(cat.name)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
              activeFilter === cat.name 
                ? 'bg-orange-500 text-white' 
                : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* --- Grid de Pratos --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {categories.map((cat) => (
          // Se o filtro for "Todos", mostra tudo. Se não, só mostra a categoria certa.
          (activeFilter === 'Todos' || activeFilter === cat.name) && cat.menu_items.map((item: any) => (
            <div key={item.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row gap-4 h-full">
               {/* Imagem */}
               <div className="w-full md:w-32 h-40 md:h-32 bg-gray-200 rounded-lg overflow-hidden shrink-0">
                  {item.image_url ? (
                    <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">Sem foto</div>
                  )}
               </div>

               {/* Conteúdo */}
               <div className="flex flex-col flex-1 justify-between">
                 <div>
                    <div className="flex justify-between items-start">
                       <h3 className="font-bold text-gray-900">{item.name}</h3>
                       {/* Tag da Categoria (Pequena pílula cinza) */}
                       <span className="text-[10px] bg-gray-100 text-gray-500 px-2 py-1 rounded-full uppercase font-bold tracking-wider">
                         {cat.name}
                       </span>
                    </div>
                    <p className="text-sm text-gray-500 mt-2 line-clamp-2">{item.description}</p>
                 </div>
                 <div className="mt-4 font-bold text-orange-600">
                    € {item.price.toFixed(2)}
                 </div>
               </div>
            </div>
          ))
        ))}
      </div>
    </div>
  )
}