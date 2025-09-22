'use client'

import { useState } from 'react'
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter 
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table'
import { showErrorToast, showSuccessToast } from '@/lib/toast-utils'

export default function WinnerSelectionModal({ 
  open, 
  onOpenChange, 
  submissions, 
  contestWeek,
  onWinnersSelected 
}: { 
  open: boolean
  onOpenChange: (open: boolean) => void
  submissions: any[]
  contestWeek: string
  onWinnersSelected: () => void
}) {
  const [selectedWinners, setSelectedWinners] = useState<string[]>([])
  const [loading, setLoading] = useState(false)

  const handleWinnerToggle = (contentId: string) => {
    setSelectedWinners(prev => 
      prev.includes(contentId) 
        ? prev.filter(id => id !== contentId)
        : [...prev, contentId]
    )
  }

  const handleSelectWinners = async () => {
    if (selectedWinners.length === 0) {
      showErrorToast('No winners selected', 'Please select at least one winner')
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/admin/select-winners', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          winnerIds: selectedWinners,
          contestWeek
        })
      })

      const data = await response.json()

      if (response.ok) {
        showSuccessToast('Success', data.message)
        onWinnersSelected()
        onOpenChange(false)
        setSelectedWinners([])
      } else {
        showErrorToast('Error', data.error || 'Failed to select winners')
      }
    } catch (error) {
      showErrorToast('Error', 'Failed to select winners')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Select Contest Winners</DialogTitle>
        </DialogHeader>
        
        <div className="py-4">
          <p className="text-sm text-muted-foreground mb-4">
            Select the best submissions to be featured as winners for contest {contestWeek}.
          </p>
          
          {submissions.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">No submissions available for selection.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Select</TableHead>
                  <TableHead>Creator</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Product</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {submissions.map((submission) => (
                  <TableRow key={submission.id}>
                    <TableCell>
                      <Checkbox
                        checked={selectedWinners.includes(submission.id)}
                        onCheckedChange={() => handleWinnerToggle(submission.id)}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{submission.creator.username}</div>
                    </TableCell>
                    <TableCell className="font-medium">{submission.title}</TableCell>
                    <TableCell>{submission.contentType}</TableCell>
                    <TableCell>
                      {submission.product 
                        ? submission.product.name 
                        : <span className="text-muted-foreground">No product</span>}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button 
            onClick={handleSelectWinners} 
            disabled={loading || selectedWinners.length === 0}
          >
            {loading ? 'Selecting...' : `Select (${selectedWinners.length}) Winners`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
