# ERLC AI

An independent creator workspace for Roblox ER:LC communities and developers.

## Creator studios

- **Clothing Studio**: uniform concepts, apparel briefs, and Roblox template guidance.
- **ELS Studio**: emergency-lighting concepts and implementation plans for users' own Roblox experiences.
- **Livery Studio**: vehicle graphics and fleet identity specifications.
- **Delivery Studio**: delivery scenarios, objectives, route notes, and rewards.
- **Developer Studio**: Roblox Studio and Luau development assistance.
- **AI Assistant**: routes creator requests to the relevant workflow.

This project is not affiliated with Roblox or the ER:LC game.

## Current architecture

- Next.js App Router, React, and TypeScript.
- A local ERLC engine in `lib/erlc-engine.ts`.
- A server-side chat route that runs local intent matching and domain-specific response rules.
- A health endpoint that reports the local engine status.
- No external AI provider key is required for the v0.1 prototype.

## Run locally

1. Install Node.js 20 or newer.
2. Install dependencies with `npm install`.
3. Start the development server with `npm run dev`.
4. Open `http://localhost:3000`.

## Important model status

The current local engine is an early deterministic prototype, not a trained neural-network language model. It recognizes a small set of ERLC creator topics and returns structured starter guidance. The next engineering stages are a larger curated ERLC knowledge base, a safe tool registry, persistent project memory, asset-generation pipelines, evaluation tests, and eventually training and serving a model that we own.

Do not claim that an asset is exported, uploaded, installed, or tested unless that has actually happened. Do not claim access to private ER:LC servers or proprietary game systems. Respect Roblox platform rules and intellectual property.
