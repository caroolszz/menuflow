import React from 'react'
import MenuItem from './MenuItem'

interface MenuSectionProps {
  title: string
  items: any[] // Poderíamos tipar melhor, mas para MVP ok
}

export default function MenuSection({ title, items }: MenuSectionProps) {
  return (
    <div className="mb-8">
      <h2 className="text-xl font-bold text-gray-800 mb-4 px-2 border-l-4 border-gray-800">
        {title}
      </h2>

      <div className="grid gap-2">
        {items.map((item) => (
          <MenuItem 
            key={item.id}
            name={item.name}
            description={item.description}
            price={item.price}
            image_url={item.image_url}
          />
        ))}
      </div>
    </div>
  )
}