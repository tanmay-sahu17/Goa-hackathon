# Hacker House Goa 2026 - PFP Generator

This is a Next.js application designed to instantly generate custom Hacker House Goa 2026 Profile Pictures (PFPs) with perfectly aligned branding. It meets all Format A constraints: zero logins, zero loading delays, and automatic crop.

## Deployment on Vercel (Production Ready)

To properly utilize the "Share to X" OpenGraph image previews, this application **must** be deployed to a public URL. The easiest way to deploy is on Vercel.

### Step 1: Vercel Blob Storage Setup
This app relies on Vercel Blob to temporarily host generated profile pictures so Twitter can crawl them.
1. Go to your [Vercel Dashboard](https://vercel.com/dashboard) and create a new project by importing this repository.
2. In the Vercel project, go to the **Storage** tab and create a new **Blob** store.
3. Once created, Vercel will automatically add the `BLOB_READ_WRITE_TOKEN` to your project's Environment Variables.

### Step 2: Deploy
1. Click **Deploy**.
2. Once the build finishes, your app will be live on a `.vercel.app` domain.
3. Test the "Share to X" button. Twitter will now successfully scrape your Vercel URL and display the Profile Picture beautifully within the tweet!

## Local Development

If you wish to run the project locally, copy the example environment file:
```bash
cp .env.example .env.local
```

Then, run the development server:
```bash
npm run dev
```

*Note: When running on `localhost:3000`, the "Share to X" button will only paste a text link, because Twitter's servers cannot crawl your private local network to see the image.*
