'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { showErrorToast, showSuccessToast } from '@/lib/toast-utils'

interface Product {
  id: string
  name: string
  business: {
    username: string
    businessProfile: {
      companyName: string
    } | null
  }
}

export default function ContentForm({ onSuccess }: { onSuccess?: () => void }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [contentUrl, setContentUrl] = useState('')
  const [contentType, setContentType] = useState('image')
  const [selectedProduct, setSelectedProduct] = useState('')
  const [products, setProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [loadingProducts, setLoadingProducts] = useState(true)
  const router = useRouter()

  // Fetch available products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch('/api/content/products')
        const data = await response.json()

        if (response.ok) {
          setProducts(data.products)
        } else {
          showErrorToast('Error', data.error || 'Failed to fetch products')
        }
      } catch (error) {
        showErrorToast('Error', 'Failed to fetch products')
      } finally {
        setLoadingProducts(false)
      }
    }

    fetchProducts()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const response = await fetch('/api/content/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title,
          description,
          contentUrl,
          contentType,
          productId: selectedProduct || null,
        }),
      })

      const data = await response.json()

      if (response.ok) {
        showSuccessToast('Content submitted', 'Your content has been submitted successfully.')
        // Reset form
        setTitle('')
        setDescription('')
        setContentUrl('')
        setContentType('image')
        setSelectedProduct('')
        // Call success callback or redirect
        if (onSuccess) {
          onSuccess()
        } else {
          router.refresh()
        }
      } else {
        showErrorToast('Error', data.error || 'Something went wrong')
      }
    } catch (error) {
      showErrorToast('Error', 'An unexpected error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <FormField>
          <FormItem>
            <FormLabel>Content Title</FormLabel>
            <FormControl>
              <Input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                disabled={isLoading}
                placeholder="Enter content title"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        </FormField>
      </div>

      <div className="space-y-2">
        <FormField>
          <FormItem>
            <FormLabel>Description</FormLabel>
            <FormControl>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                disabled={isLoading}
                placeholder="Describe your content"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        </FormField>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <FormField>
            <FormItem>
              <FormLabel>Content Type</FormLabel>
              <Select value={contentType} onValueChange={setContentType} disabled={isLoading}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select content type" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="image">Image</SelectItem>
                  <SelectItem value="video">Video</SelectItem>
                  <SelectItem value="text">Text</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          </FormField>
        </div>

        <div className="space-y-2">
          <FormField>
            <FormItem>
              <FormLabel>Product (optional)</FormLabel>
              <Select 
                value={selectedProduct} 
                onValueChange={setSelectedProduct} 
                disabled={isLoading || loadingProducts}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a product" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {loadingProducts ? (
                    <SelectItem value="loading" disabled>
                      Loading products...
                    </SelectItem>
                  ) : (
                    <>
                      <SelectItem value="">No product</SelectItem>
                      {products.map((product) => (
                        <SelectItem key={product.id} value={product.id}>
                          {product.name} ({product.business.businessProfile?.companyName || product.business.username})
                        </SelectItem>
                      ))}
                    </>
                  )}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          </FormField>
        </div>
      </div>

      <div className="space-y-2">
        <FormField>
          <FormItem>
            <FormLabel>Content URL</FormLabel>
            <FormControl>
              <Input
                type="url"
                value={contentUrl}
                onChange={(e) => setContentUrl(e.target.value)}
                disabled={isLoading}
                placeholder="https://example.com/content.jpg"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        </FormField>
      </div>

      <Button type="submit" disabled={isLoading}>
        {isLoading ? 'Submitting...' : 'Submit Content'}
      </Button>
    </Form>
  )
}
