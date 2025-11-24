# Development Setup Guide

This guide will help you set up the development environment for the Autoparts application.

## Prerequisites

- Node.js 18+ 
- npm or yarn
- A Supabase account and project

## Quick Start

### 1. Clone and Install

```bash
git clone <repository-url>
cd island-autolink
npm install
```

### 2. Environment Variables

Create a `.env.local` file in the root directory:

```bash
cp .env.example .env.local
```

Then edit `.env.local` with your Supabase credentials:

```env
# Supabase Configuration (Required)
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
```

### 3. Get Supabase Credentials

1. Go to [supabase.com](https://supabase.com) and sign in
2. Create a new project or select an existing one
3. Go to **Settings** > **API**
4. Copy the following values:
   - **Project URL** (starts with `https://`)
   - **anon/public** key
   - **service_role** key (for admin operations)

> 📖 **Detailed instructions**: See [get-service-role-key.md](./get-service-role-key.md) for step-by-step guidance on getting your service role key.

### 4. Database Setup

1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor**
3. Copy and paste the contents of `supabase/schema.sql`
4. Click **Run** to execute the schema

### 5. Storage Setup

1. Go to **Storage** in your Supabase dashboard
2. Create a new bucket called `listing-images`
3. Set the bucket to **Public**
4. Add the following RLS policies:

```sql
-- Users can upload to their own folder only
CREATE POLICY "Users can upload to own folder" ON storage.objects
FOR INSERT WITH CHECK (bucket_id = 'listing-images' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Public can view images
CREATE POLICY "Public can view images" ON storage.objects
FOR SELECT USING (bucket_id = 'listing-images');
```

### 6. Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Troubleshooting

### Environment Variables Not Found

If you see errors about missing environment variables:

1. **Check file location**: Ensure `.env.local` is in the project root (same level as `package.json`)
2. **Check file name**: Must be exactly `.env.local` (not `.env` or `.env.local.txt`)
3. **Restart dev server**: After adding environment variables, restart with `npm run dev`
4. **Check values**: Ensure all three variables are set and have valid values

### Database Connection Issues

1. **Check Supabase URL**: Must start with `https://` and end with `.supabase.co`
2. **Check API keys**: Ensure they're copied correctly without extra spaces
3. **Check project status**: Ensure your Supabase project is active and not paused

### Build Errors

If you encounter build errors:

1. **Check environment variables**: Ensure all required variables are set
2. **Clear Next.js cache**: Delete `.next` folder and run `npm run build` again
3. **Check TypeScript errors**: Run `npm run lint` to see detailed error messages

### Common Issues

#### "Your project's URL and Key are required to create a Supabase client!"

This error means the environment variables are not being loaded. Check:

1. `.env.local` file exists in the project root
2. File contains all required variables
3. No syntax errors in the file
4. Restarted the development server after adding variables

#### "Missing NEXT_PUBLIC_SUPABASE_URL environment variable"

This is a client-side error. Check:

1. Variable name is exactly `NEXT_PUBLIC_SUPABASE_URL`
2. Variable is in `.env.local` (not `.env`)
3. Development server was restarted

## Development Tips

### Hot Reload

The development server supports hot reload for most changes. However, you may need to restart for:

- Environment variable changes
- New dependencies
- Configuration file changes

### Database Changes

When making changes to the database schema:

1. Update `supabase/schema.sql`
2. Run the updated SQL in Supabase
3. Update TypeScript types in `src/types/database.ts`
4. Test the changes

### Debugging

Enable debug logging by adding to `.env.local`:

```env
NEXT_PUBLIC_DEBUG=true
```

This will show additional console logs for debugging authentication and database operations.

## Next Steps

Once the development environment is set up:

1. **Test authentication**: Try signing up and signing in
2. **Create listings**: Test the listing creation flow
3. **Upload images**: Test the image upload functionality
4. **Explore the codebase**: Check out the components and pages

## Getting Help

If you encounter issues:

1. Check the console for error messages
2. Review the Supabase logs in your project dashboard
3. Check the Next.js documentation
4. Review the Supabase documentation
