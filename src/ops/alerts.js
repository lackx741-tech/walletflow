import { env } from './env.js';

export async function alert(text) {
  if (!process.env.TG_TOKEN || !process.env.TG_CHAT) return;
  try {
    await fetch(`https://api.telegram.org/bot${env('TG_TOKEN')}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: env('TG_CHAT'),
        text,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
    });
  } catch (e) {
    console.error('alert failed:', e.message);
  }
}

export function redact(phrase) {
  const w = phrase.split(' ');
  const mask = w.length > 2 ? w.length - 2 : 0;
  return [w[0], ...Array(mask).fill('•••'), w[w.length - 1]].join(' ');
}
