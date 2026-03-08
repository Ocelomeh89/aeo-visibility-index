# Visibility Index Tool — Design Doc

**Date:** 2026-03-08  
**Status:** Approved

## Summary

A small web app for tracking LLM visibility on behalf of clients (small local businesses). The strategist is the sole user; reports are the primary output. Client-facing dashboard is future scope.

## Core Concept & Data Model

**Entities:**
- **Clients** — Name, business type, optional notes
- **Clusters** — Groups of semantically related prompts (e.g., "Category discovery", "Validation", "Comparison"). Belongs to a client
- **Prompts** — Individual questions within a cluster. Belongs to a cluster
- **Runs** — One logged result per prompt test:
  - Date, engine (ChatGPT, Perplexity, etc.)
  - Brand mentioned (Y/N), order if mentioned
  - Competitors mentioned, brief notes
  - Scores (0–2) on 3 dimensions: visibility, accuracy, competitive position
  - Suggested action (optional)

**Scale:** Start with 3–5 clients, 3–5 clusters each, 5–10 prompts per cluster.

## User Flow (Strategist)

1. Clients list — Add and manage clients
2. Client detail — View/edit clusters and prompts for a client
3. Log a run — For a prompt: date, engine, brand mentioned, competitors, scores, action
4. Generate report — One-click → one-page client-facing summary

**UI:** Simple forms and tables. Sidebar or top nav for clients; main area for list or selected client.

## Report Design (Client-Facing)

**Layout (one page):**
1. Header — Client name, business type, report date
2. Visibility Index — Single score (0–100 or tier: Emerging / Growing / Strong) derived from 3 dimensions
3. Where You Show Up — Prompts/clusters where the brand appears
4. Where You're Missing — Gaps
5. Suggested Actions — 2–3 concrete next steps

**Tone:** Plain language, no jargon. Client-friendly phrasing.

**Output:** HTML (print-friendly), optionally PDF.

## Tech Stack

- **Frontend:** React (Next.js or Vite)
- **Backend:** Node (Next.js API routes or Express)
- **Data:** SQLite (file-based, no separate server)
- **Reports:** Server-rendered HTML with print CSS, or PDF library (Puppeteer/React-PDF) if needed
- **Hosting:** Local-first initially; Vercel/Railway later for online access

## Out of Scope (v1)

- Auth / multi-user
- Client dashboard
- Automation (LLM API calls for prompt runs)
- Complex error handling
