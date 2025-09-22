'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { UserRole } from '@/generated/prisma'
import ProductForm from '@/components/products/product-form'
import ProductList from '@/components/products/product-list'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useCurrentUser } from '@/lib/user-client'

export default function BusinessDashboardPage() {
  const { user, loading } = useCurrentUser()
  const [activeTab, setActiveTab] = useState('products')

  useEffect(() => {
  }, [])

  if (loading) {
    return <div>Loading...</div>
  }

  if (!user) {
    return <div>Error loading user data</div>
  }

  if (user.role !== UserRole.BUSINESS) {
    return <div>Access denied. This page is for business users only.</div>
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Welcome, {user.username}!</CardTitle>
            <CardDescription>
              Business Owner Dashboard
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p>You are logged in as {user.email}</p>
          </CardContent>
        </Card>

        {user.subscription && (
          <Card>
            <CardHeader>
              <CardTitle>Subscription</CardTitle>
              <CardDescription>
                Your current plan
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p>Tier: {user.subscription.tier}</p>
              <p>AI Credits: {user.subscription.aiCredits}</p>
              <p>Max Products: {user.subscription.maxProducts}</p>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Quick Stats</CardTitle>
            <CardDescription>
              Your business overview
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p>Products: {user.products?.length || 0}</p>
            <p>Content Submissions: {user.products?.reduce((total, product) => total + (product.contents?.length || 0), 0) || 0}</p>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList>
          <TabsTrigger value="products">My Products</TabsTrigger>
          <TabsTrigger value="create">Add Product</TabsTrigger>
        </TabsList>
        <TabsContent value="products">
          <Card>
            <CardHeader>
              <CardTitle>Your Products</CardTitle>
              <CardDescription>
                Manage your product listings
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ProductList />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="create">
          <Card>
            <CardHeader>
              <CardTitle>Add New Product</CardTitle>
              <CardDescription>
                Create a new product for promotion
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <ProductForm 
                onSuccess={() => {
                  setActiveTab('products')
                }} 
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
