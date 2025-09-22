import { ReactNode } from 'react'

interface ToastTemplateProps {
  title: string | ReactNode
  description?: string | ReactNode
  variant?: 'default' | 'success' | 'error' | 'warning' | 'info'
}

export function ToastTemplate({ 
  title, 
  description, 
  variant = 'default' 
}: ToastTemplateProps) {
  const variantStyles = {
    default: '',
    success: 'text-green-600',
    error: 'text-red-600',
    warning: 'text-yellow-600',
    info: 'text-blue-600',
  }

  const titleStyle = variantStyles[variant] || variantStyles.default

  return (
    <div className="flex flex-col">
      {typeof title === 'string' ? (
        <strong className={titleStyle}>{title}</strong>
      ) : (
        <div className={titleStyle}>{title}</div>
      )}
      {description && (
        <div className="mt-1 text-sm text-gray-600 dark:text-gray-300">
          {typeof description === 'string' ? description : description}
        </div>
      )}
    </div>
  )
}
