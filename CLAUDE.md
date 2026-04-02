# AI Platform

## What This Project Is
A customer-facing AI generation platform. Users sign up, buy credits, generate images/videos, and track usage. Built on the Eternium API.

## Tech Stack
- React 19 + Vite
- Tailwind CSS
- React Router DOM (for page routing)
- Supabase JS client (for auth)
- Eternium API (for AI generation, credits, usage)

## Project Structure
src/
  components/     - Reusable UI (Navbar, Sidebar, Cards, Modals)
  pages/          - Route pages (Login, Signup, Dashboard, Generate, Usage, Keys, Credits)
  contexts/       - React contexts (AuthContext, AppContext)
  lib/            - API clients (supabase.js, eternium.js)
  App.jsx
  main.jsx

## Environment Variables (.env)
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_ETERNIUM_API_KEY=etrn_your_key
VITE_ETERNIUM_API_URL=https://api.eternium.ai

## Design Rules
- Dark theme: slate-950 base, slate-900 cards, slate-800 borders
- Accent: violet-500 for primary actions, emerald-500 for success states
- Sidebar navigation on desktop, bottom tabs on mobile
- All API calls show loading states and handle errors gracefully

## Key Conventions
- Functional components only
- Tailwind utility classes
- Environment variables accessed via import.meta.env.VITE_*
- API key never exposed in client code (use env vars)

## What NOT to Do
- Never expose the Supabase service role key
- Never hardcode API keys in source files
- Never commit .env files to git
