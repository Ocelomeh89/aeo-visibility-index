"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

type Prompt = {
  id: string;
  text: string;
};

type Cluster = {
  id: string;
  name: string;
  prompts: Prompt[];
};

type Client = {
  id: string;
  name: string;
  businessType: string | null;
  notes: string | null;
  clusters: Cluster[];
};

export default function ClientDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [client, setClient] = useState<Client | null>(null);
  const [loading, setLoading] = useState(true);
  const [clusterName, setClusterName] = useState("");
  const [showClusterForm, setShowClusterForm] = useState(false);
  const [promptText, setPromptText] = useState<Record<string, string>>({});
  const [showPromptForm, setShowPromptForm] = useState<string | null>(null);

  useEffect(() => {
    fetchClient();
  }, [id]);

  async function fetchClient() {
    try {
      const res = await fetch(`/api/clients/${id}`);
      const data = await res.json();
      if (res.ok) setClient(data);
      else if (res.status === 404) router.push("/clients");
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleAddCluster(e: React.FormEvent) {
    e.preventDefault();
    if (!clusterName.trim()) return;
    try {
      const res = await fetch(`/api/clients/${id}/clusters`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: clusterName.trim() }),
      });
      if (res.ok) {
        setClusterName("");
        setShowClusterForm(false);
        fetchClient();
      }
    } catch (err) {
      console.error(err);
    }
  }

  async function handleAddPrompt(clusterId: string, e: React.FormEvent) {
    e.preventDefault();
    const text = promptText[clusterId]?.trim();
    if (!text) return;
    try {
      const res = await fetch(`/api/clusters/${clusterId}/prompts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (res.ok) {
        setPromptText((prev) => ({ ...prev, [clusterId]: "" }));
        setShowPromptForm(null);
        fetchClient();
      }
    } catch (err) {
      console.error(err);
    }
  }

  if (loading || !client) {
    return (
      <main className="min-h-screen p-8">
        <p>Loading…</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        <Link href="/clients" className="text-sm text-gray-500 hover:text-gray-700 mb-2 inline-block">
          ← Clients
        </Link>
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-2xl font-bold">{client.name}</h1>
            {client.businessType && (
              <p className="text-gray-600">{client.businessType}</p>
            )}
            {client.notes && (
              <p className="text-sm text-gray-500 mt-1">{client.notes}</p>
            )}
          </div>
          <Link
            href={`/api/clients/${id}/report/html`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            Generate report
          </Link>
        </div>

        <div className="space-y-6">
          {client.clusters.map((cluster) => (
            <div key={cluster.id} className="border rounded-lg p-4 bg-white">
              <h2 className="font-semibold text-lg mb-3">{cluster.name}</h2>
              <ul className="space-y-2 mb-3">
                {cluster.prompts.map((prompt) => (
                  <li key={prompt.id} className="flex justify-between items-center py-1">
                    <span className="text-gray-700">{prompt.text}</span>
                    <Link
                      href={`/clients/${id}/prompts/${prompt.id}/run`}
                      className="text-sm text-blue-600 hover:underline"
                    >
                      Log run
                    </Link>
                  </li>
                ))}
              </ul>
              {showPromptForm === cluster.id ? (
                <form
                  onSubmit={(e) => handleAddPrompt(cluster.id, e)}
                  className="flex gap-2 mb-2"
                >
                  <input
                    type="text"
                    value={promptText[cluster.id] || ""}
                    onChange={(e) =>
                      setPromptText((prev) => ({ ...prev, [cluster.id]: e.target.value }))
                    }
                    placeholder="Prompt text"
                    className="flex-1 px-3 py-2 border rounded"
                    autoFocus
                  />
                  <button type="submit" className="px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
                    Add
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowPromptForm(null)}
                    className="px-3 py-2 border rounded hover:bg-gray-100"
                  >
                    Cancel
                  </button>
                </form>
              ) : (
                <button
                  onClick={() => setShowPromptForm(cluster.id)}
                  className="text-sm text-blue-600 hover:underline"
                >
                  + Add prompt
                </button>
              )}
            </div>
          ))}

          {showClusterForm ? (
            <form onSubmit={handleAddCluster} className="border rounded-lg p-4 bg-gray-50">
              <input
                type="text"
                value={clusterName}
                onChange={(e) => setClusterName(e.target.value)}
                placeholder="Cluster name (e.g. Category discovery)"
                className="w-full px-3 py-2 border rounded mb-2"
                autoFocus
              />
              <div className="flex gap-2">
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
                  Add cluster
                </button>
                <button
                  type="button"
                  onClick={() => { setShowClusterForm(false); setClusterName(""); }}
                  className="px-4 py-2 border rounded hover:bg-gray-100"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <button
              onClick={() => setShowClusterForm(true)}
              className="text-blue-600 hover:underline"
            >
              + Add cluster
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
