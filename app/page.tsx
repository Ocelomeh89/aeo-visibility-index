import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen p-8">
      <h1 className="text-2xl font-bold mb-4">AEO Visibility Index</h1>
      <p className="mb-4">
        Track LLM visibility for your clients and generate reports.
      </p>
      <Link
        href="/clients"
        className="text-blue-600 hover:underline"
      >
        View clients →
      </Link>
    </main>
  );
}
