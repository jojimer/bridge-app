'use client'

import { useEffect, useState } from 'react'

// Simple bar chart component
export default function SimpleBarChart({ 
  data, 
  title,
  height = 200
}: { 
  data: { name: string; value: number }[]
  title: string
  height?: number
}) {
  const maxValue = Math.max(...data.map(item => item.value), 0)
  
  return (
    <div className="w-full">
      <h3 className="text-lg font-medium mb-4">{title}</h3>
      <div className="flex items-end justify-between h-48">
        {data.map((item, index) => (
          <div key={index} className="flex flex-col items-center flex-1 px-1">
            <div className="text-xs text-gray-500 mb-1">{item.value}</div>
            <div 
              className="w-full bg-blue-500 rounded-t transition-all duration-300 hover:bg-blue-600"
              style={{ 
                height: maxValue > 0 ? `${(item.value / maxValue) * height}px` : '0px',
                minHeight: '2px'
              }}
            />
            <div className="text-xs text-gray-600 mt-1 text-center">{item.name}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
