# Autoparts - Next.js App

A modern Next.js application built with TypeScript, TailwindCSS, and Supabase for auto parts management.

## 🚀 Tech Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: TailwindCSS
- **Database**: Supabase
- **Authentication**: Supabase Auth UI
- **Forms**: React Hook Form + Zod validation
- **Icons**: Lucide React
- **Theming**: Next Themes
- **Utilities**: Class Variance Authority, clsx, tailwind-merge
- **Date Handling**: date-fns

## 📦 Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd autoparts
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
```

4. Configure your environment variables in `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## 🛠️ Available Scripts

- `npm run dev` - Start the development server with Turbopack
- `npm run build` - Build the application for production with Turbopack
- `npm run start` - Start the production server
- `npm run lint` - Run ESLint for code quality checks

## 🌐 Environment Variables

Create a `.env.local` file in the root directory with the following variables:

```env
# Supabase Configuration (Required)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# Server-only: Supabase Service Role Key (for admin operations)
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### Environment Variable Details:

- **NEXT_PUBLIC_SUPABASE_URL**: Your Supabase project URL (found in Project Settings > API)
- **NEXT_PUBLIC_SUPABASE_ANON_KEY**: Your Supabase anonymous/public key (safe to expose to client)
- **SUPABASE_SERVICE_ROLE_KEY**: Your Supabase service role key (server-only, never expose to client)

> ⚠️ **Important**: The service role key has admin privileges and should never be exposed to the client. It's only used in server-side operations.

## 🗄️ Database Setup

1. Run the SQL schema from `supabase/schema.sql` in your Supabase SQL editor
2. This will create all necessary tables, RLS policies, and relationships

## 📁 Storage Configuration

### Supabase Storage Setup

1. Go to **Storage** in your Supabase dashboard
2. Create a new bucket called `listing-images`
3. Set the bucket to **Public**
4. Create the following RLS policies:

```sql
-- Users can upload to their own folder only
CREATE POLICY "Users can upload to own folder" ON storage.objects
FOR INSERT WITH CHECK (bucket_id = 'listing-images' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Public can view images
CREATE POLICY "Public can view images" ON storage.objects
FOR SELECT USING (bucket_id = 'listing-images');
```

### Storage Structure
- **Bucket Name**: `listing-images`
- **Path Structure**: `user-{uid}/listing-{listing_id}/image-{index}.jpg`
- **Access**: Public read, authenticated upload to own folder only
- **Recommendation**: Use signed URLs for listing images shown publicly

## 🎨 Styling

This project uses TailwindCSS with a custom design system. The configuration includes:

- Custom CSS variables for theming
- Dark mode support
- Responsive design utilities
- Custom color palette
- Component variants using Class Variance Authority

## 📁 Project Structure

```
src/
├── app/                 # Next.js App Router pages
├── components/          # Reusable React components
├── ui/                  # UI component library
├── lib/                 # Utility functions and configurations
└── types/               # TypeScript type definitions
```

## 🔧 Development

1. Start the development server:
```bash
npm run dev
```

2. Open [http://localhost:3000](http://localhost:3000) in your browser

3. The application will automatically reload when you make changes

## 🚀 Deployment

The application can be deployed to any platform that supports Next.js:

- **Vercel** (recommended)
- **Netlify**
- **Railway**
- **Docker**

For Vercel deployment:
1. Connect your repository to Vercel
2. Add environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

## 📝 License

This project is licensed under the MIT License.
