'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { showErrorToast } from '@/lib/toast-utils'

export default function ProductsPage() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1
  })

  // Fetch products
  const fetchProducts = async (page = 1) => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '12'
      })
      
      if (searchTerm) params.append('search', searchTerm)
      
      const response = await fetch(`/api/content/products?${params}`)
      const data = await response.json()
      
      if (response.ok) {
        setProducts(data.products)
        setPagination(data.pagination)
      } else {
        showErrorToast("Error", data.error || 'Failed to fetch products')
      }
      
    } finally {
      setLoading(false)
    }
  }

  // Handle search
  const handleSearch = () => {
    fetchProducts(1)
  }

  // Handle page change
  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      fetchProducts(newPage)
    }
  }

  // Load products on initial render
  useEffect(() => {
    fetchProducts()
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4">
        <Input
          placeholder="Search products..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          className="flex-grow"
        />
        <Button onClick={handleSearch}>Search</Button>
      </div>

      {loading ? (
        <div className="text-center py-8">
          <p>Loading products...</p>
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-500">No products found.</p>
        </div>
      ) : (
        <div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {products.map((product: any) => (
              <Card key={product.id}>
                <CardHeader>
                  <CardTitle>{product.name}</CardTitle>
                  <CardDescription>
                    {product.category || 'Uncategorized'}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-500 mb-2">
                    ${product.price.toFixed(2)}
                  </p>
                  <p className="text-sm mb-4 line-clamp-2">
                    {product.description}
                  </p>
                  <div className="text-sm">
                    <p className="font-medium">
                      {product.business.businessProfile?.companyName || product.business.username}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          
          {pagination.totalPages > 1 && (
            <div className="flex justify-between items-center mt-8">
              <Button
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={pagination.page <= 1}
              >
                Previous
              </Button>
              <span className="text-sm text-gray-500">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <Button
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={pagination.page >= pagination.totalPages}
              >
                Next
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
