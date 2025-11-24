# Facebook Integration Setup

This document explains how to set up Facebook posting for new auto parts listings.

## Overview

The Facebook integration allows new listings to be automatically posted to a Facebook Page when they are created. This is implemented as a server action stub that can be wired up with Supabase Edge Functions or cron jobs.

## Files

- `src/lib/actions/facebook.ts` - Server actions for Facebook posting
- `src/components/ListingForm.tsx` - Integration point (commented out by default)

## Setup Steps

### 1. Facebook App Setup

1. Go to [Facebook Developers](https://developers.facebook.com/)
2. Create a new app or use existing one
3. Add "Facebook Login" product
4. Generate a Page Access Token:
   - Go to Graph API Explorer
   - Select your app and page
   - Generate a long-lived token (60 days)
   - Exchange for permanent token using your app secret

### 2. Environment Variables

Add these to your `.env.local`:

```bash
# Facebook Integration
FACEBOOK_PAGE_ACCESS_TOKEN=your_long_lived_page_token
FACEBOOK_PAGE_ID=your_page_id
FACEBOOK_APP_ID=your_app_id
FACEBOOK_APP_SECRET=your_app_secret
```

### 3. Database Table

Create the `facebook_posts` table in Supabase:

```sql
CREATE TABLE facebook_posts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'posted', 'failed')),
  post_data JSONB NOT NULL,
  facebook_post_id TEXT,
  error_message TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  scheduled_for TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  posted_at TIMESTAMP WITH TIME ZONE,
  retry_count INTEGER DEFAULT 0,
  max_retries INTEGER DEFAULT 3
);

-- Index for efficient querying
CREATE INDEX idx_facebook_posts_status ON facebook_posts(status);
CREATE INDEX idx_facebook_posts_scheduled ON facebook_posts(scheduled_for);
```

### 4. Enable Integration

1. Uncomment the import in `src/components/ListingForm.tsx`:
   ```typescript
   import { enqueueFacebookPost } from "@/lib/actions/facebook"
   ```

2. Uncomment the Facebook posting code in the `onSubmit` function

3. Implement the database insertion in `enqueueFacebookPost` function

### 5. Supabase Edge Function (Optional)

Create a Supabase Edge Function to process Facebook posts:

```typescript
// supabase/functions/facebook-post/index.ts
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

serve(async (req) => {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )

  // Get pending Facebook posts
  const { data: posts } = await supabase
    .from('facebook_posts')
    .select('*')
    .eq('status', 'pending')
    .lte('scheduled_for', new Date().toISOString())
    .limit(10)

  for (const post of posts || []) {
    try {
      // Update status to processing
      await supabase
        .from('facebook_posts')
        .update({ status: 'processing' })
        .eq('id', post.id)

      // Post to Facebook (implement actual API call)
      const result = await postToFacebook(
        post.post_data,
        Deno.env.get('FACEBOOK_PAGE_ACCESS_TOKEN')!
      )

      if (result.success) {
        await supabase
          .from('facebook_posts')
          .update({ 
            status: 'posted',
            facebook_post_id: result.post_id,
            posted_at: new Date().toISOString()
          })
          .eq('id', post.id)
      } else {
        await supabase
          .from('facebook_posts')
          .update({ 
            status: 'failed',
            error_message: result.error,
            retry_count: post.retry_count + 1
          })
          .eq('id', post.id)
      }
    } catch (error) {
      console.error('Error processing Facebook post:', error)
    }
  }

  return new Response(JSON.stringify({ processed: posts?.length || 0 }))
})
```

### 6. Cron Job Setup

Set up a cron job to call the Edge Function every 5 minutes:

```bash
# Add to your crontab
*/5 * * * * curl -X POST https://your-project.supabase.co/functions/v1/facebook-post
```

## Post Format

Facebook posts will be formatted as:

```
🔧 FOR SALE: BMW Engine for Sale

Complete BMW engine in excellent condition. Perfect for restoration projects.

💰 Price: JMD 150,000
📍 Location: Kingston

#AutoParts #Jamaica #CarParts
```

## Error Handling

- Failed posts are retried up to 3 times
- Errors are logged in the `facebook_posts` table
- Listing creation doesn't fail if Facebook posting fails
- Status tracking: pending → processing → posted/failed

## Security Notes

- Facebook API keys are stored as environment variables
- Server actions run on the server side
- Edge Functions have access to service role key
- No client-side exposure of API credentials

## Testing

1. Create a test listing
2. Check the `facebook_posts` table for the queued task
3. Monitor the Edge Function logs
4. Verify the post appears on your Facebook Page

## Troubleshooting

- Check Facebook App permissions
- Verify Page Access Token is valid
- Monitor Supabase logs for errors
- Check Facebook Graph API rate limits
