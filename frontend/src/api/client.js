const API_URL = import.meta.env.VITE_API_URL || "";

/**
 * Analyzes a customer support ticket text.
 */
export async function analyzeTicket(ticketText) {
  const res = await fetch(`${API_URL}/api/analyze-ticket`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ ticket_text: ticketText }),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.detail || `Server error (${res.status})`);
  }

  return res.json();
}

/**
 * Checks backend health and Groq configuration status.
 */
export async function checkHealth() {
  try {
    const res = await fetch(`${API_URL}/api/health`);
    if (!res.ok) return { status: "error", groq_configured: false };
    return res.json();
  } catch (err) {
    return { status: "offline", groq_configured: false };
  }
}

/**
 * Fetches sample preset tickets from the backend.
 */
/**
 * Rewrites drafted response text into a specified tone (empathetic, concise, technical).
 */
export async function rewriteTone(responseText, tone, category = null) {
  const res = await fetch(`${API_URL}/api/rewrite-tone`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      response_text: responseText,
      tone,
      category,
    }),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.detail || `Rewrite failed (${res.status})`);
  }

  return res.json();
}

