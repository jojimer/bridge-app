'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { showErrorToast, showSuccessToast } from '@/lib/toast-utils'

export default function ContentIdeasGenerator() {
  const [productName, setProductName] = useState('')
  const [productDescription, setProductDescription] = useState('')
  const [count, setCount] = useState(5)
  const [ideas, setIdeas] = useState('')
  const [loading, setLoading] = useState(false)

  const handleGenerate = async () => {
    if (!productName.trim() || !productDescription.trim()) {
      showErrorToast('Error', 'Please enter product name and description')
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/ai/content-ideas', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          productName,
          productDescription,
          count
        })
      })

      const data = await response.json()

      if (response.ok) {
        setIdeas(data.content.text)
        showSuccessToast('Success', 'Content ideas generated successfully')
      } else {
        showErrorToast('Error', data.error || 'Failed to generate content ideas')
      }
    } catch (error) {
      showErrorToast('Error', 'Failed to generate content ideas')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Content Ideas Generator</CardTitle>
        <CardDescription>
          Get creative ideas for promoting your product
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="ideas-product-name">Product Name</Label>
            <Input
              id="ideas-product-name"
              placeholder="Enter product name"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="count">Number of Ideas</Label>
            <Input
              id="count"
              type="number"
              min="1"
              max="20"
              value={count}
              onChange={(e) => setCount(parseInt(e.target.value) || 5)}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="ideas-product-description">Product Description</Label>
          <Textarea
            id="ideas-product-description"
            placeholder="Enter product description"
            value={productDescription}
            onChange={(e) => setProductDescription(e.target.value)}
            rows={3}
          />
        </div>

        <Button 
          onClick={handleGenerate} 
          disabled={loading}
          className="w-full"
        >
          {loading ? 'Generating...' : 'Generate Ideas'}
        </Button>

        {ideas && (
          <div className="space-y-2">
            <Label>Content Ideas</Label>
            <Textarea
              value={ideas}
              readOnly
              rows={8}
            />
            <Button 
              variant="outline" 
              onClick={() => navigator.clipboard.writeText(ideas)}
            >
              Copy to Clipboard
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
