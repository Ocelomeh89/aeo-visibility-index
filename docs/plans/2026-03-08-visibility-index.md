# Visibility Index Tool Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a small web app (React frontend, Node backend) to track LLM visibility for clients and generate client-facing reports.

**Architecture:** Next.js full-stack app with React frontend, API routes, SQLite (via better-sqlite3 or Prisma), and server-rendered HTML reports. Single-user, no auth.

**Tech Stack:** Next.js 14+, React, SQLite, Tailwind CSS (optional), HTML/print CSS for reports

---

### Task 1: Project Scaffold

**Files:**
- Create: `package.json`, `next.config.js`, `tsconfig.json`
- Create: `app/layout.tsx`, `app/page.tsx`

**Step 1: Initialize Next.js project**

```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --no-import-alias
```

Use defaults; choose yes for Tailwind if prompted.

**Step 2: Verify dev server runs**

```bash
npm run dev
```

Expected: App runs at http://localhost:3000

**Step 3: Commit**

```bash
git add .
git commit -m "chore: scaffold Next.js app"
```

---

### Task 2: SQLite Schema & DB Setup

**Files:**
- Create: `lib/db.ts` — DB connection
- Create: `prisma/schema.prisma` (or raw SQL migrations)

**Schema:**

```prisma
model Client {
  id          String   @id @default(cuid())
  name        String
  businessType String?
  notes       String?
  clusters    Cluster[]
}

model Cluster {
  id        String   @id @default(cuid())
  name      String
  clientId  String
  client    Client   @relation(fields: [clientId], references: [id])
  prompts   Prompt[]
}

model Prompt {
  id        String   @id @default(cuid())
  text      String
  clusterId String
  cluster   Cluster  @relation(fields: [clusterId], references: [id])
  runs      Run[]
}

model Run {
  id               String  @id @default(cuid())
  promptId         String
  prompt           Prompt  @relation(fields: [promptId], references: [id])
  date             DateTime
  engine           String  // ChatGPT, Perplexity, etc.
  brandMentioned   Boolean
  brandOrder       Int?
  competitors      String?
  notes            String?
  visibilityScore  Int     // 0-2
  accuracyScore    Int     // 0-2
  competitiveScore Int     // 0-2
  suggestedAction  String?
}
```

**Step 1: Add Prisma and SQLite**

```bash
npm install prisma @prisma/client
npx prisma init
```

**Step 2: Write schema** in `prisma/schema.prisma` (datasource: sqlite, provider: sqlite)

**Step 3: Run migration**

```bash
npx prisma migrate dev --name init
```

**Step 4: Create `lib/db.ts`** — PrismaClient singleton

**Step 5: Commit**

```bash
git add .
git commit -m "feat: add SQLite schema and Prisma client"
```

---

### Task 3: Clients API

**Files:**
- Create: `app/api/clients/route.ts` — GET (list), POST (create)
- Create: `app/api/clients/[id]/route.ts` — GET, PATCH, DELETE

**Step 1: Implement GET /api/clients** — return all clients

**Step 2: Implement POST /api/clients** — create client (name, businessType?, notes?)

**Step 3: Implement GET /api/clients/[id]** — return client with clusters

**Step 4: Implement PATCH /api/clients/[id]**

**Step 5: Implement DELETE /api/clients/[id]**

**Step 6: Test with curl or browser**

**Step 7: Commit**

```bash
git add app/api/clients lib/db.ts
git commit -m "feat: add clients API"
```

---

### Task 4: Clusters & Prompts API

**Files:**
- Create: `app/api/clients/[id]/clusters/route.ts` — GET, POST
- Create: `app/api/clusters/[id]/route.ts` — PATCH, DELETE
- Create: `app/api/clusters/[id]/prompts/route.ts` — GET, POST
- Create: `app/api/prompts/[id]/route.ts` — PATCH, DELETE

**Step 1: Implement clusters CRUD** (scoped to client)

**Step 2: Implement prompts CRUD** (scoped to cluster)

**Step 3: Test**

**Step 4: Commit**

```bash
git add app/api
git commit -m "feat: add clusters and prompts API"
```

---

### Task 5: Runs API

**Files:**
- Create: `app/api/prompts/[id]/runs/route.ts` — GET, POST

**Step 1: Implement POST** — create run (date, engine, brandMentioned, brandOrder?, competitors?, notes?, visibilityScore, accuracyScore, competitiveScore, suggestedAction?)

**Step 2: Implement GET** — list runs for prompt

**Step 3: Commit**

```bash
git add app/api
git commit -m "feat: add runs API"
```

---

### Task 6: Clients List UI

**Files:**
- Create: `app/clients/page.tsx` — list clients, link to detail
- Modify: `app/page.tsx` — link to /clients or redirect

**Step 1: Create clients list page** — fetch /api/clients, display table or cards, add "New client" button

**Step 2: Style with Tailwind** (simple table or card layout)

**Step 3: Commit**

```bash
git add app/clients app/page.tsx
git commit -m "feat: add clients list UI"
```

---

### Task 7: Client Detail UI

**Files:**
- Create: `app/clients/[id]/page.tsx` — client detail with clusters, prompts, "Add cluster" / "Add prompt"
- Create: `components/ClusterCard.tsx` (optional)
- Create: `components/PromptRow.tsx` (optional)

**Step 1: Fetch client with clusters and prompts**

**Step 2: Display clusters** — each cluster shows prompts

**Step 3: Add cluster form** — inline or modal

**Step 4: Add prompt form** — per cluster

**Step 5: Link "Log run" per prompt** (can go to Task 8)

**Step 6: Commit**

```bash
git add app/clients
git commit -m "feat: add client detail UI with clusters and prompts"
```

---

### Task 8: Log Run UI

**Files:**
- Create: `app/clients/[id]/prompts/[promptId]/run/page.tsx` — form to log a run
- Or: `components/LogRunModal.tsx` — modal on client detail page

**Step 1: Create form** — date, engine (select), brandMentioned (checkbox), brandOrder (number), competitors (text), notes, visibilityScore (0-2), accuracyScore (0-2), competitiveScore (0-2), suggestedAction

**Step 2: Submit to POST /api/prompts/[id]/runs**

**Step 3: Redirect back to client detail or show success**

**Step 4: Commit**

```bash
git add app
git commit -m "feat: add log run UI"
```

---

### Task 9: Report Generation — Data & API

**Files:**
- Create: `app/api/clients/[id]/report/route.ts` — GET returns report data (aggregated)
- Create: `lib/report.ts` — compute visibility index, wins, gaps, actions from runs

**Step 1: Implement `lib/report.ts`**
- Aggregate runs by cluster/prompt
- Compute visibility index: average of (visibility + accuracy + competitive) / 3, scaled 0–100 or mapped to Emerging/Growing/Strong
- Identify "wins" — prompts where brand mentioned
- Identify "gaps" — prompts where brand not mentioned (or low score)
- Collect suggested actions

**Step 2: Implement GET /api/clients/[id]/report** — return JSON or trigger HTML

**Step 3: Commit**

```bash
git add lib/report.ts app/api/clients
git commit -m "feat: add report data computation and API"
```

---

### Task 10: Report HTML Output

**Files:**
- Create: `app/api/clients/[id]/report/html/route.ts` — GET returns HTML
- Create: `components/ReportTemplate.tsx` or `lib/report-template.ts` — HTML string/template

**Step 1: Create report HTML template** — header, visibility index, wins, gaps, actions. Print-friendly CSS (inline or separate stylesheet).

**Step 2: GET /api/clients/[id]/report/html** — fetch report data, render template, return HTML with Content-Type: text/html

**Step 3: Add "Generate report" button on client detail page** — opens report in new tab or downloads HTML

**Step 4: Commit**

```bash
git add app/api app/clients
git commit -m "feat: add report HTML generation and download"
```

---

### Task 11: Polish & README

**Files:**
- Modify: `README.md` — setup, run, usage
- Optional: basic error states, loading states

**Step 1: Update README** — how to install, run dev, add clients, log runs, generate reports

**Step 2: Quick manual test** — full flow

**Step 3: Commit**

```bash
git add README.md
git commit -m "docs: add README with setup and usage"
```
