/**
 * TRONFERNO: Telegram Logger — Drain event notifications
 * CONFIRMED — Telegram screenshot #4 ("Telegram logging").
 */
const BOT_TOKEN = process.env.TRON_TG_BOT_TOKEN;
const CHAT_ID = process.env.TRON_TG_CHAT_ID;

async function logToTelegram(message) {
  if (!BOT_TOKEN || !CHAT_ID) return;

  try {
    const url = `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`;
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: CHAT_ID,
        text: `🔥 TronFerno\n${message}`,
        parse_mode: "HTML"
      })
    });
  } catch(e) {
    console.error("[tron-tg]", e.message);
  }
}

module.exports = { logToTelegram };
