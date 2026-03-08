"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Client = {
  id: string;
  name: string;
  businessType: string | null;
  notes: string | null;
};

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [businessType, setBusinessType] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    fetchClients();
  }, []);

  async function fetchClients() {
    try {
      const res = await fetch("/api/clients");
      const data = await res.json();
      if (res.ok) setClients(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await fetch("/api/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          businessType: businessType || undefined,
          notes: notes || undefined,
        }),
      });
      if (res.ok) {
        setName("");
        setBusinessType("");
        setNotes("");
        setShowForm(false);
        fetchClients();
      }
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <Link href="/" className="text-sm text-gray-500 hover:text-gray-700 mb-2 inline-block">
              ← Home
            </Link>
            <h1 className="text-2xl font-bold">Clients</h1>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            {showForm ? "Cancel" : "New client"}
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleSubmit} className="mb-6 p-4 border rounded-lg bg-gray-50">
            <div className="space-y-2 mb-4">
              <label className="block text-sm font-medium">Name *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-3 py-2 border rounded"
              />
            </div>
            <div className="space-y-2 mb-4">
              <label className="block text-sm font-medium">Business type</label>
              <input
                type="text"
                value={businessType}
                onChange={(e) => setBusinessType(e.target.value)}
                placeholder="e.g. Local restaurant"
                className="w-full px-3 py-2 border rounded"
              />
            </div>
            <div className="space-y-2 mb-4">
              <label className="block text-sm font-medium">Notes</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                className="w-full px-3 py-2 border rounded"
              />
            </div>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
              Add client
            </button>
          </form>
        )}

        {loading ? (
          <p>Loading clients…</p>
        ) : clients.length === 0 ? (
          <p className="text-gray-500">No clients yet. Add one to get started.</p>
        ) : (
          <div className="border rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-100">
                <tr>
                  <th className="text-left px-4 py-3">Name</th>
                  <th className="text-left px-4 py-3">Business type</th>
                  <th className="text-left px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {clients.map((client) => (
                  <tr key={client.id} className="border-t hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">
                      <Link href={`/clients/${client.id}`} className="text-blue-600 hover:underline">
                        {client.name}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{client.businessType || "—"}</td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/clients/${client.id}`}
                        className="text-sm text-blue-600 hover:underline"
                      >
                        View →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
