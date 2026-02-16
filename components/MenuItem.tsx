import React from 'react'

interface MenuItemProps {
  name: string
  description: string | null
  price: number
  image_url: string | null
}

export default function MenuItem({ name, description, price, image_url }: MenuItemProps) {
  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex justify-between items-start mb-4">
      <div className="flex-1 pr-4">
        <h3 className="font-semibold text-gray-900">{name}</h3>
        <p className="text-gray-500 text-sm mt-1 line-clamp-2">
          {description}
        </p>
        <p className="text-gray-900 font-medium mt-3">
          € {price.toFixed(2)}
        </p>
      </div>

      {image_url && (
        <div className="w-24 h-24 bg-gray-200 rounded-lg overflow-hidden shrink-0">
          <img 
            src={image_url} 
            alt={name} 
            className="w-full h-full object-cover"
          />
        </div>
      )}
    </div>
  )
}