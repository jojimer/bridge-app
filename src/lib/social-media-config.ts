// Social Media API Configuration
export const SOCIAL_MEDIA_CONFIG = {
  instagram: {
    apiBaseUrl: 'https://graph.instagram.com',
    oauthUrl: 'https://api.instagram.com/oauth/authorize',
    tokenUrl: 'https://api.instagram.com/oauth/access_token',
    clientId: process.env.INSTAGRAM_CLIENT_ID,
    clientSecret: process.env.INSTAGRAM_CLIENT_SECRET,
    redirectUri: process.env.INSTAGRAM_REDIRECT_URI,
  },
  facebook: {
    apiBaseUrl: 'https://graph.facebook.com',
    oauthUrl: 'https://www.facebook.com/v18.0/dialog/oauth',
    tokenUrl: 'https://graph.facebook.com/v18.0/oauth/access_token',
    clientId: process.env.FACEBOOK_APP_ID,
    clientSecret: process.env.FACEBOOK_APP_SECRET,
    redirectUri: process.env.FACEBOOK_REDIRECT_URI,
  },
  tiktok: {
    apiBaseUrl: 'https://open-api.tiktok.com',
    oauthUrl: 'https://www.tiktok.com/auth/authorize/',
    clientId: process.env.TIKTOK_CLIENT_KEY,
    clientSecret: process.env.TIKTOK_CLIENT_SECRET,
    redirectUri: process.env.TIKTOK_REDIRECT_URI,
  },
  youtube: {
    apiBaseUrl: 'https://www.googleapis.com/youtube/v3',
    oauthUrl: 'https://accounts.google.com/o/oauth2/auth',
    tokenUrl: 'https://oauth2.googleapis.com/token',
    clientId: process.env.YOUTUBE_CLIENT_ID,
    clientSecret: process.env.YOUTUBE_CLIENT_SECRET,
    redirectUri: process.env.YOUTUBE_REDIRECT_URI,
  }
}

// Social media platforms supported by the app
export const SOCIAL_PLATFORMS = [
  'instagram',
  'facebook',
  'tiktok',
  'youtube'
] as const

export type SocialPlatform = typeof SOCIAL_PLATFORMS[number]

// Content types supported by each platform
export const PLATFORM_CONTENT_TYPES: Record<SocialPlatform, string[]> = {
  instagram: ['image', 'video', 'carousel'],
  facebook: ['image', 'video', 'text'],
  tiktok: ['video'],
  youtube: ['video']
}
