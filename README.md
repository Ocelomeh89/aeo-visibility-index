# AEO Visibility Index

Track LLM visibility for your clients and generate client-facing reports. Add clients, define prompt clusters, log results from ChatGPT/Perplexity/etc., and produce one-page reports.

## Setup

```bash
npm install
```

Create a `.env` file with:

```
DATABASE_URL="file:./dev.db"
```

Initialize the database:

```bash
npx prisma migrate dev
```

## Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Usage

1. **Add clients** — Go to Clients → New client. Enter name, business type, and optional notes.

2. **Add clusters** — Open a client → Add cluster. Name clusters by intent (e.g. "Category discovery", "Validation", "Comparison").

3. **Add prompts** — Inside each cluster, add the actual prompt questions you test in AI engines.

4. **Log runs** — For each prompt, click "Log run". Enter date, engine (ChatGPT, Perplexity, etc.), whether the brand was mentioned, competitors, and scores (0–2) for visibility, accuracy, and competitive position.

5. **Generate report** — On the client detail page, click "Generate report" to open a one-page HTML report. Share it with your client or print to PDF.

## Tech

- Next.js 14, React, TypeScript, Tailwind
- Prisma + SQLite
- Reports: server-rendered HTML (print-friendly)
