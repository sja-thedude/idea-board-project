"use client";

import { useEffect, useState } from "react";

interface Idea {
  id: number;
  text: string;
  upvotes: number;
}

export default function App() {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchIdeas = async () => {
    try {
      const res = await fetch("http://localhost:5002/ideas");
      if (!res.ok) throw new Error("Failed to fetch ideas");
      const data = await res.json();
      setIdeas(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchIdeas();
    const interval = setInterval(fetchIdeas, 5000); // auto-refresh every 5s
    return () => clearInterval(interval);
  }, []);

  const addIdea = async () => {
    if (!text) return;

    setLoading(true);
    try {
      const res = await fetch("http://localhost:5002/ideas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });

      if (!res.ok) {
        const errData = await res.json();
        console.error("Error submitting idea:", errData.message);
        setLoading(false);
        return;
      }

      setText("");
      fetchIdeas();
    } catch (err) {
      console.error("Network error:", err);
    } finally {
      setLoading(false);
    }
  };

  const upvote = async (id: number) => {
    try {
      const res = await fetch(`http://localhost:5002/ideas/${id}/upvote`, { method: "POST" });
      if (!res.ok) console.error("Upvote failed");
      fetchIdeas();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-4 max-w-xl mx-auto">
      <h1 className="text-3xl font-bold mb-4">Idea Board</h1>
      <div className="flex mb-4">
        <input
          type="text"
          maxLength={280}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Enter your idea..."
          className="flex-1 border p-2 rounded"
        />
        <button
          onClick={addIdea}
          disabled={loading}
          className="ml-2 px-4 bg-blue-600 text-white rounded disabled:opacity-50"
        >
          {loading ? "Submitting..." : "Submit"}
        </button>
      </div>
      <div className="grid gap-4">
        {ideas.map((idea) => (
          <div key={idea.id} className="p-4 border rounded flex justify-between items-center">
            <span>{idea.text}</span>
            <button
              onClick={() => upvote(idea.id)}
              className="px-2 py-1 bg-green-500 text-white rounded"
            >
              👍 {idea.upvotes}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}