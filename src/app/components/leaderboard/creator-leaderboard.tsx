'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { showErrorToast } from '@/lib/toast-utils'

export default function CreatorLeaderboard() {
  const [topCreators, setTopCreators] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const response = await fetch('/api/engagement/top-content')
        const data = await response.json()
        
        if (response.ok) {
          // In a real implementation, we would group by creator and calculate scores
          // For now, we'll mock the data
          const mockCreators = [
            {
              id: '1',
              username: 'ai_artist_pro',
              score: 1250,
              rank: 1,
              contentCount: 24,
              avgLikes: 1250,
              tier: 'ELITE'
            },
            {
              id: '2',
              username: 'social_guru',
              score: 980,
              rank: 2,
              contentCount: 18,
              avgLikes: 980,
              tier: 'PRO'
            },
            {
              id: '3',
              username: 'creative_mind',
              score: 875,
              rank: 3,
              contentCount: 15,
              avgLikes: 875,
              tier: 'PRO'
            },
            {
              id: '4',
              username: 'content_creator',
              score: 650,
              rank: 4,
              contentCount: 12,
              avgLikes: 650,
              tier: 'FREE'
            },
            {
              id: '5',
              username: 'trending_user',
              score: 520,
              rank: 5,
              contentCount: 8,
              avgLikes: 520,
              tier: 'FREE'
            }
          ]
          
          setTopCreators(mockCreators)
        } else {
          showErrorToast('Error', data.error || 'Failed to fetch leaderboard')
        }
      } catch (error) {
        showErrorToast('Error', 'Failed to fetch leaderboard')
      } finally {
        setLoading(false)
      }
    }
    
    fetchLeaderboard()
  }, [])

  const getRankBadge = (rank: number) => {
    switch (rank) {
      case 1:
        return <Badge className="bg-yellow-500">🥇 #{rank}</Badge>
      case 2:
        return <Badge className="bg-gray-400">🥈 #{rank}</Badge>
      case 3:
        return <Badge className="bg-amber-700">🥉 #{rank}</Badge>
      default:
        return <Badge variant="secondary">#{rank}</Badge>
    }
  }

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'ELITE':
        return 'text-purple-600'
      case 'PRO':
        return 'text-blue-600'
      case 'FREE':
        return 'text-gray-600'
      default:
        return 'text-gray-600'
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Creator Leaderboard</CardTitle>
        <CardDescription>
          Top performing content creators this week
        </CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="text-center py-8">
            <p>Loading leaderboard...</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Rank</TableHead>
                <TableHead>Creator</TableHead>
                <TableHead>Content</TableHead>
                <TableHead className="text-right">Avg Likes</TableHead>
                <TableHead className="text-right">Score</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {topCreators.map((creator) => (
                <TableRow key={creator.id}>
                  <TableCell>
                    {getRankBadge(creator.rank)}
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{creator.username}</div>
                    <div className={`text-sm ${getTierColor(creator.tier)}`}>
                      {creator.tier}
                    </div>
                  </TableCell>
                  <TableCell>
                    {creator.contentCount} posts
                  </TableCell>
                  <TableCell className="text-right">
                    {creator.avgLikes.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {creator.score.toLocaleString()}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  )
}
