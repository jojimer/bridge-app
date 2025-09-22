'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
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
import { showErrorToast, showSuccessToast } from '@/lib/toast-utils'

const formSchema = z.object({
  name: z.string().min(1, 'Product name is required'),
  description: z.string().min(1, 'Description is required'),
  price: z.string().refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) >= 0, {
    message: 'Price must be a valid positive number',
  }),
  category: z.string().optional(),
  imageUrl: z.string().url('Please enter a valid URL').optional().or(z.literal('')),
})

type FormValues = z.infer<typeof formSchema>

export default function ProductForm({ onSuccess }: { onSuccess?: () => void }) {
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      description: '',
      price: '',
      category: '',
      imageUrl: '',
    },
  })

  const onSubmit = async (values: FormValues) => {
    setIsLoading(true)

    console.log('Form submitted with data:', { ...values, imageFile })
    console.log('User selected file:', imageFile)

    // Handle file upload if a file is selected
    let finalImageUrl = values.imageUrl || ''
    if (imageFile) {
      try {
        // Create form data for file upload
        const formData = new FormData()
        formData.append('file', imageFile)
        
        console.log('Uploading file:', imageFile.name)
        
        // Upload the file to our API endpoint
        const uploadResponse = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
          credentials: 'include'
        })
        
        console.log('Upload response status:', uploadResponse.status)
        
        if (uploadResponse.ok) {
          const uploadData = await uploadResponse.json()
          finalImageUrl = uploadData.url // Use the uploaded file URL
          console.log('Final image URL:', finalImageUrl)
        } else {
          throw new Error('File upload failed')
        }
      } catch (uploadError) {
        console.error('Upload error:', uploadError)
        showErrorToast("Upload Error", "Failed to upload image file")
        setIsLoading(false)
        return
      }

    }

      const numericPrice = parseFloat(values.price);
      if (isNaN(numericPrice)) {
        showErrorToast("Invalid Price", "Please enter a valid price");
        setIsLoading(false);
        return;
      }

    try {
      console.log('Creating product with data:', { ...values, imageUrl: finalImageUrl })
      
      const response = await fetch('/api/products/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...values,
          price: parseFloat(values.price),
          imageUrl: finalImageUrl,
        }),
        credentials: 'include'
      })
      
      console.log('Product creation response status:', response.status)
      
      const data = await response.json()
      console.log('Product creation response data:', data)

      if (response.ok) {
        showSuccessToast("Product created", "Your product has been created successfully.")
        // Reset form
        form.reset()
        setImageFile(null)
        // Call success callback or redirect
        if (onSuccess) {
          onSuccess()
        } else {
          router.refresh()
        }
      } else {
        showErrorToast("Error", data.error || 'Failed to create product')
      }
    } catch (error) {
      console.error('Product creation error:', error)
      showErrorToast("Error", "An unexpected error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImageFile(e.target.files[0])
      // Clear the URL input when a file is selected
      form.setValue('imageUrl', '')
    }
  }

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    form.setValue('imageUrl', value)
    // Clear the file when URL is entered
    if (value) {
      setImageFile(null)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Product Name</FormLabel>
              <FormControl>
                <Input {...field} disabled={isLoading} placeholder="Enter product name" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <div className="space-y-2">
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea {...field} disabled={isLoading} placeholder="Enter product description" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <FormField
            control={form.control}
            name="price"
            render={({ field }) => (
            <FormItem>
              <FormLabel>Price ($)</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  step="0.01"
                  {...field}
                  disabled={isLoading}
                  placeholder="0.00"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
            )}
          />
        </div>

        <div className="space-y-2">
          <FormField
            control={form.control}
            name="category"
            render={({ field }) => (
            <FormItem>
              <FormLabel>Category</FormLabel>
              <FormControl>
                <Input
                  type="text"
                  {...field}
                  disabled={isLoading}
                  placeholder="Product category"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
            )}
          />
        </div>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <FormField
            name="imageFile"
            render={() => (
            <FormItem>
              <FormLabel>Image Upload</FormLabel>
              <FormControl>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  disabled={isLoading}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
            )}
          />
        </div>


        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-white text-gray-500">Or</span>
          </div>
        </div>
        
        <div className="space-y-2">
          <FormField
            control={form.control}
            name="imageUrl"
            render={({ field }) => (
            <FormItem>
              <FormLabel>Image URL (optional)</FormLabel>
              <FormControl>
                <Input
                  type="url"
                  {...field}
                  onChange={handleUrlChange}
                  disabled={isLoading}
                  placeholder="https://example.com/image.jpg"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
            )}
          />
        </div>
      </div>

      <Button type="submit" disabled={isLoading || !form.formState.isDirty}>
        {isLoading ? 'Creating...' : 'Create Product'}
      </Button>
      </form>
    </Form>
  )
}
