# Environment Variables Setup

This project requires Supabase environment variables to function properly.

## Required Environment Variables

Create a `.env.local` file in the root of this project with the following variables:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

## How to Get Supabase Credentials

1. Go to your Supabase project dashboard
2. Navigate to Settings → API
3. Copy the **Project URL** and **Public Anon Key**
4. Add them to your `.env.local` file

## Important Notes

- Never commit `.env.local` to version control
- The `.gitignore` file already prevents this
- If you're using Vercel, add these variables to your environment variables in the dashboard
- For local development, restart your Next.js server after adding the variables

## Troubleshooting

If you see the error "Missing Supabase environment variables", make sure:
1. The `.env.local` file exists in the project root
2. The variables are spelled correctly
3. The values are valid Supabase credentials
4. You've restarted your development server
