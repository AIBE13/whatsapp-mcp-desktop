// Messages this app sent, kept for a while in memory only (never on disk).
// When the other phone cannot decrypt a message, WhatsApp asks the sender to
// send it again and Baileys calls getMessage for it; without this copy the
// other side would see "Waiting for this message" forever.

import type { proto } from "@whiskeysockets/baileys";

const MAX = 500;
const KEEP_MS = 24 * 3_600_000;
const sent = new Map<string, { message: proto.IMessage; at: number }>();

export function rememberSent(id: string | null | undefined, message: proto.IMessage | null | undefined): void {
  if (!id || !message) return;
  sent.set(id, { message, at: Date.now() });
  const cutoff = Date.now() - KEEP_MS;
  for (const [k, v] of sent) {
    if (sent.size <= MAX && v.at >= cutoff) break;
    sent.delete(k);
  }
}

export function sentMessage(id: string | null | undefined): proto.IMessage | undefined {
  if (!id) return undefined;
  const hit = sent.get(id);
  if (!hit) return undefined;
  if (Date.now() - hit.at > KEEP_MS) {
    sent.delete(id);
    return undefined;
  }
  return hit.message;
}
