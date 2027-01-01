// GARV chatbot: limits and input check shared by the page and the Worker.

export const MAX_QUESTION = 500;
export const MAX_REPLY = 1500;
/** The new question and up to 4 earlier messages. */
export const MAX_TURNS = 5;

export interface ChatMessage { role: 'user' | 'assistant'; content: string }

/** The checked chat, or null. The last message must be the visitor's question. */
export function checkChat(messages: unknown): ChatMessage[] | null {
  if (!Array.isArray(messages) || messages.length < 1 || messages.length > MAX_TURNS) return null;
  const checked: ChatMessage[] = [];
  for (const m of messages) {
    const { role, content } = (m ?? {}) as Record<string, unknown>;
    if ((role !== 'user' && role !== 'assistant') || typeof content !== 'string') return null;
    if (!content.trim() || content.length > (role === 'user' ? MAX_QUESTION : MAX_REPLY)) return null;
    checked.push({ role, content: content.trim() });
  }
  return checked.at(-1)!.role === 'user' ? checked : null;
}

/** Splits a reply into plain text and links, so the page can show links without ever using HTML from the model. */
export function linkParts(text: string): { text: string; href?: string }[] {
  const parts: { text: string; href?: string }[] = [];
  let end = 0;
  for (const m of text.matchAll(/https:\/\/[^\s<>()"']+|[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g)) {
    const link = m[0].replace(/[.,:!?]+$/, '');
    if (m.index > end) parts.push({ text: text.slice(end, m.index) });
    parts.push({ text: link, href: link.startsWith('https://') ? link : `mailto:${link}` });
    end = m.index + link.length;
  }
  if (end < text.length) parts.push({ text: text.slice(end) });
  return parts;
}
