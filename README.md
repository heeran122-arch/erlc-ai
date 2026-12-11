# ERLC AI

An AI-powered creator workspace for Roblox ER:LC communities and developers.

## Product direction

ERLC AI brings a general AI assistant together with focused creator studios:

- **Clothing Studio** — uniform concepts, apparel briefs, and Roblox template guidance.
- **ELS Studio** — emergency lighting plans, patterns, and implementation notes.
- **Livery Studio** — vehicle graphics and department fleet identity.
- **Delivery Studio** — delivery scenarios, objectives, route notes, and rewards.
- **Developer Studio** — Roblox Studio and Luau development assistance.
- **AI Assistant** — a general chat experience that can help route requests to the right workflow.

This project is an independent community tool and is not affiliated with Roblox or the ER:LC game.

## Tech stack

- Next.js App Router
- React + TypeScript
- Tailwind CSS
- Server-side AI API route using an OpenAI-compatible chat-completions endpoint

## Run locally

1. Install Node.js 20 or newer.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env.local` and add your AI provider key:

   ```env
   AI_API_KEY=your_server_side_key
   AI_BASE_URL=https://api.openai.com/v1
   AI_MODEL=gpt-4o-mini
   ```

   The key must stay server-side. Do not use a `NEXT_PUBLIC_` prefix and never commit `.env.local`.

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open http://localhost:3000.

## Deployment

Import this repository into Vercel, use the default Next.js build settings, and add `AI_API_KEY`, `AI_BASE_URL`, and `AI_MODEL` under Project Settings → Environment Variables. Redeploy after adding the variables.

## Current status

The first UI foundation and secure server-side AI chat route are in place. The creator studios currently provide specialized prompts to the AI endpoint. Actual image generation, validated Roblox clothing template export, downloadable ELS formats, asset storage, authentication, and project history are planned next.

Do not describe a generated concept as a tested or game-ready asset unless it has actually been validated in the intended Roblox workflow.
