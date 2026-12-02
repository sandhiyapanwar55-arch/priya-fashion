"use client";

import { useState } from "react";

export default function EmailSection() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function subscribe(event) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const api = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/web/";
      const response = await fetch(`${api.replace(/\/?$/, "/")}home/subscribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const result = await response.json();
      setMessage(result.status ? "Thank you for subscribing." : result.message || "Please try again.");
      if (result.status) setEmail("");
    } catch {
      setMessage("Unable to subscribe. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="saree-newsletter">
      <h2>The Boutique Letter</h2>
      <p>Receive new collection updates and seasonal offers.</p>
      <form onSubmit={subscribe}>
        <label className="sr-only" htmlFor="boutique-email">Email address</label>
        <input id="boutique-email" type="email" placeholder="Email address" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
        <button className="saree-button saree-gold" disabled={loading}>{loading ? "Joining…" : "Join"}</button>
      </form>
      <p role="status">{message}</p>
    </div>
  );
}
