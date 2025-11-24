# How to Get Your Supabase Service Role Key

The service role key is required for server-side operations like admin functions and profile creation. Here's how to get it:

## Steps

1. **Go to your Supabase Dashboard**
   - Visit [supabase.com](https://supabase.com)
   - Sign in to your account
   - Select your project

2. **Navigate to API Settings**
   - Click on **Settings** in the left sidebar
   - Click on **API** in the settings menu

3. **Find the Service Role Key**
   - Look for the **Project API keys** section
   - Find the **service_role** key (it's the secret one)
   - Click the **Copy** button next to it

4. **Update Your .env.local File**
   - Open your `.env.local` file
   - Replace `your_service_role_key_here` with the actual key
   - Save the file

## Example

Your `.env.local` should look like this:

```env
NEXT_PUBLIC_SUPABASE_URL=https://qsjgqnfdwaxyekszqxpq.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## Important Notes

- ⚠️ **Never commit the service role key to version control**
- ⚠️ **The service role key has admin privileges - keep it secret**
- ⚠️ **Only use it in server-side code, never in client-side code**

## After Updating

1. Restart your development server: `npm run dev`
2. The error should be resolved
3. You can now use admin functions and profile creation

## Troubleshooting

If you still see errors:

1. **Check the key format**: Should start with `eyJ` and be very long
2. **Check for extra spaces**: Make sure there are no spaces around the key
3. **Restart the server**: After updating `.env.local`, restart with `npm run dev`
4. **Check file location**: Ensure `.env.local` is in the project root directory
