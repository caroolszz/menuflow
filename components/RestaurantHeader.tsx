import React from 'react'

interface HeaderProps {
  name: string
  description: string | null
  color: string
  logo?: string | null
}

export default function RestaurantHeader({ name, description, color, logo }: HeaderProps) {
  return (
    <header 
      className="relative h-48 flex items-end p-6 shadow-lg overflow-hidden"
      style={{ backgroundColor: color }}
    >
      <div className="relative z-10 text-white">
        <h1 className="text-3xl font-bold mb-1 shadow-black drop-shadow-md">{name}</h1>
        {description && (
          <p className="text-sm opacity-90 drop-shadow-md">{description}</p>
        )}
      </div>
    </header>
  )
}