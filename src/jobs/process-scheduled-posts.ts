import { getScheduledPosts, postScheduledContent } from '@/lib/social-media-service'
import { NotificationService } from '@/lib/notification-service'
import prisma from '@/lib/db'
import { runEmailAutomation } from './email-automation'

export async function processScheduledPosts() {
  try {
    console.log('Checking for scheduled posts to publish...')
    
    // Get scheduled posts that are due to be posted
    const scheduledPosts = await getScheduledPosts()
    
    if (scheduledPosts.length === 0) {
      console.log('No scheduled posts to publish')
      return { success: true, message: 'No scheduled posts to publish' }
    }
    
    console.log(`Found ${scheduledPosts.length} scheduled posts to publish`)
    
    // Process each scheduled post
    const results = []
    for (const scheduledPost of scheduledPosts) {
      try {
        console.log(`Publishing scheduled post ${scheduledPost.id} to ${scheduledPost.platform}`)
        
        // Post the content
        const result = await postScheduledContent(scheduledPost.id)
        results.push({ scheduledPostId: scheduledPost.id, success: true, result })
        
        // Create notification for creator
        await NotificationService.createContentPublishedNotification(
          scheduledPost.content.creatorId,
          scheduledPost.contentId,
          scheduledPost.content.title,
          scheduledPost.platform
        ).catch(error => {
          console.error(`Failed to create publication notification for ${scheduledPost.id}:`, error)
        })

        console.log(`Successfully published scheduled post ${scheduledPost.id}`)
      } catch (error) {
        console.error(`Failed to publish scheduled post ${scheduledPost.id}:`, error)
        results.push({ 
          scheduledPostId: scheduledPost.id, 
          success: false, 
          error: error.message 
        })
      }
    }
    
    return {
      success: true,
      message: `Processed ${scheduledPosts.length} scheduled posts`,
      results
    }
  } catch (error) {
    console.error('Error processing scheduled posts:', error)
    return {
      success: false,
      error: error.message
    }
  }
}

export async function runAllJobs() {
  try {
    console.log('Starting all scheduled jobs...')
    
    // Run scheduled posts job
    const postsResult = await processScheduledPosts()
    console.log('Scheduled posts job result:', postsResult)
    
    // Run email automation job
    const emailResult = await runEmailAutomation()
    console.log('Email automation job result:', emailResult)
    
    return {
      success: true,
      jobs: {
        scheduledPosts: postsResult,
        emailAutomation: emailResult
      }
    }
  } catch (error) {
    console.error('Error running all jobs:', error)
    return {
      success: false,
      error: error.message
    }
  }
}

// Run the jobs
if (require.main === module) {
  runAllJobs()
    .then(result => {
      console.log('All jobs completed:', result)
      process.exit(0)
    })
    .catch(error => {
      console.error('Jobs failed:', error)
      process.exit(1)
    })
}
