'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { showErrorToast, showSuccessToast } from '@/lib/toast-utils'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export default function ImageGenerationTool() {
  const [prompt, setPrompt] = useState('')
  const [model, setModel] = useState('stable-diffusion-v1-5')
  const [provider, setProvider] = useState('stability')
  const [imageUrl, setImageUrl] = useState('')
  const [loading, setLoading] = useState(false)

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      showErrorToast('Error', 'Please enter a prompt')
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/ai/generate-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          prompt,
          model,
          provider
        })
      })

      const data = await response.json()

      if (response.ok) {
        setImageUrl(data.content.imageUrl)
        showSuccessToast('Success', 'Image generated successfully')
      } else {
        showErrorToast('Error', data.error || 'Failed to generate image')
      }
    } catch (error) {
      showErrorToast('Error', 'Failed to generate image')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>AI Image Generation</CardTitle>
        <CardDescription>
          Create stunning visuals for your content
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="image-prompt">Image Prompt</Label>
          <Textarea
            id="image-prompt"
            placeholder="Describe the image you want to generate..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={3}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="image-provider">AI Provider</Label>
            <Select value={provider} onValueChange={setProvider}>
              <SelectTrigger>
                <SelectValue placeholder="Select provider" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="stability">Stability AI</SelectItem>
                <SelectItem value="openai">OpenAI DALL-E</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="image-model">Model</Label>
            <Select value={model} onValueChange={setModel}>
              <SelectTrigger>
                <SelectValue placeholder="Select model" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="stable-diffusion-v1-5">Stable Diffusion v1.5</SelectItem>
                <SelectItem value="stable-diffusion-xl">Stable Diffusion XL</SelectItem>
                <SelectItem value="dall-e-2">DALL-E 2</SelectItem>
                <SelectItem value="dall-e-3">DALL-E 3</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Button 
          onClick={handleGenerate} 
          disabled={loading}
          className="w-full"
        >
          {loading ? 'Generating...' : 'Generate Image'}
        </Button>

        {imageUrl && (
          <div className="space-y-2">
            <Label>Generated Image</Label>
            <div className="flex justify-center">
              <img 
                src={imageUrl} 
                alt="AI Generated" 
                className="max-w-full h-auto rounded-lg border"
              />
            </div>
            <Button 
              variant="outline" 
              onClick={() => window.open(imageUrl, '_blank')}
              className="w-full"
            >
              Open in New Tab
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
