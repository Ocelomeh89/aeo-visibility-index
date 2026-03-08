"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

type Prompt = {
  id: string;
  text: string;
  cluster: { name: string };
};

const ENGINES = ["ChatGPT", "Perplexity", "Gemini", "Copilot", "Other"];

export default function LogRunPage() {
  const params = useParams();
  const router = useRouter();
  const clientId = params.id as string;
  const promptId = params.promptId as string;

  const [prompt, setPrompt] = useState<Prompt | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [engine, setEngine] = useState("ChatGPT");
  const [brandMentioned, setBrandMentioned] = useState(false);
  const [brandOrder, setBrandOrder] = useState<number | "">("");
  const [competitors, setCompetitors] = useState("");
  const [notes, setNotes] = useState("");
  const [visibilityScore, setVisibilityScore] = useState(1);
  const [accuracyScore, setAccuracyScore] = useState(1);
  const [competitiveScore, setCompetitiveScore] = useState(1);
  const [suggestedAction, setSuggestedAction] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/clients/${clientId}`);
        const client = await res.json();
        if (!res.ok) {
          router.push("/clients");
          return;
        }
        const cluster = client.clusters?.find((c: { prompts: { id: string }[] }) =>
          c.prompts.some((pr: { id: string }) => pr.id === promptId)
        );
        const p = cluster?.prompts?.find((pr: { id: string }) => pr.id === promptId);
        if (p && cluster) {
          setPrompt({
            ...p,
            cluster: { name: cluster.name },
          });
        } else {
          router.push(`/clients/${clientId}`);
        }
      } catch {
        router.push("/clients");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [clientId, promptId, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(`/api/prompts/${promptId}/runs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date,
          engine,
          brandMentioned,
          brandOrder: brandOrder === "" ? undefined : brandOrder,
          competitors: competitors.trim() || undefined,
          notes: notes.trim() || undefined,
          visibilityScore,
          accuracyScore,
          competitiveScore,
          suggestedAction: suggestedAction.trim() || undefined,
        }),
      });
      if (res.ok) {
        router.push(`/clients/${clientId}`);
      } else {
        const err = await res.json();
        alert(err.error || "Failed to save");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to save");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading || !prompt) {
    return (
      <main className="min-h-screen p-8">
        <p>Loading…</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-xl mx-auto">
        <Link
          href={`/clients/${clientId}`}
          className="text-sm text-gray-500 hover:text-gray-700 mb-4 inline-block"
        >
          ← Back to client
        </Link>
        <div className="mb-4 p-3 bg-gray-50 rounded">
          <p className="text-sm text-gray-600">{prompt.cluster?.name}</p>
          <p className="font-medium">{prompt.text}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              className="w-full px-3 py-2 border rounded"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Engine</label>
            <select
              value={engine}
              onChange={(e) => setEngine(e.target.value)}
              className="w-full px-3 py-2 border rounded"
            >
              {ENGINES.map((e) => (
                <option key={e} value={e}>{e}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={brandMentioned}
                onChange={(e) => setBrandMentioned(e.target.checked)}
              />
              Brand mentioned
            </label>
          </div>
          {brandMentioned && (
            <div>
              <label className="block text-sm font-medium mb-1">Order of mention (1 = first)</label>
              <input
                type="number"
                min={1}
                value={brandOrder}
                onChange={(e) =>
                  setBrandOrder(e.target.value === "" ? "" : parseInt(e.target.value, 10))
                }
                className="w-full px-3 py-2 border rounded"
              />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium mb-1">Competitors mentioned</label>
            <input
              type="text"
              value={competitors}
              onChange={(e) => setCompetitors(e.target.value)}
              placeholder="e.g. Competitor A, Competitor B"
              className="w-full px-3 py-2 border rounded"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              className="w-full px-3 py-2 border rounded"
            />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Visibility (0–2)</label>
              <input
                type="number"
                min={0}
                max={2}
                value={visibilityScore}
                onChange={(e) => setVisibilityScore(parseInt(e.target.value, 10))}
                className="w-full px-3 py-2 border rounded"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Accuracy (0–2)</label>
              <input
                type="number"
                min={0}
                max={2}
                value={accuracyScore}
                onChange={(e) => setAccuracyScore(parseInt(e.target.value, 10))}
                className="w-full px-3 py-2 border rounded"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Competitive (0–2)</label>
              <input
                type="number"
                min={0}
                max={2}
                value={competitiveScore}
                onChange={(e) => setCompetitiveScore(parseInt(e.target.value, 10))}
                className="w-full px-3 py-2 border rounded"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Suggested action</label>
            <input
              type="text"
              value={suggestedAction}
              onChange={(e) => setSuggestedAction(e.target.value)}
              placeholder="e.g. Add comparison page"
              className="w-full px-3 py-2 border rounded"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {submitting ? "Saving…" : "Save run"}
            </button>
            <Link
              href={`/clients/${clientId}`}
              className="px-4 py-2 border rounded hover:bg-gray-100"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </main>
  );
}
