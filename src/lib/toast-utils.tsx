import { toast } from "sonner"
import { ToastTemplate } from "@/components/ui/toast-template"
import { ReactNode } from "react"

interface ToastOptions {
  title: string | ReactNode
  description?: string | ReactNode
  variant?: 'default' | 'success' | 'error' | 'warning' | 'info'
}

export function showToast(options: ToastOptions) {
  return toast(<ToastTemplate {...options} />)
}

export function showErrorToast(title: string, description?: string) {
  return showToast({
    title,
    description,
    variant: 'error'
  })
}

export function showSuccessToast(title: string, description?: string) {
  return showToast({
    title,
    description,
    variant: 'success'
  })
}

export function showWarningToast(title: string, description?: string) {
  return showToast({
    title,
    description,
    variant: 'warning'
  })
}

export function showInfoToast(title: string, description?: string) {
  return showToast({
    title,
    description,
    variant: 'info'
  })
}
