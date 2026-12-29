export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method Not Allowed" });
  }

  const { name, email, message } = req.body || {};

  if (!name || !email || !message) {
    return res.status(400).json({ ok: false, error: "Заполните все поля" });
  }

  const escapeHtml = (value = "") =>
    String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");

  const htmlText = [
    "🚨 <b>Новое дело · CBI</b>",
    "",
    `<b>Имя:</b> ${escapeHtml(name)}`,
    `<b>Email:</b> <code>${escapeHtml(email)}</code>`,
    "",
    "<b>Сообщение:</b>",
    escapeHtml(message),
  ].join("\n");

  const plainText = [
    "Новое дело · CBI",
    "",
    `Имя: ${name}`,
    `Email: ${email}`,
    "",
    "Сообщение:",
    message,
  ].join("\n");

  const sendToTelegram = (payload) =>
    fetch(`https://api.telegram.org/bot${process.env.BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).then((response) => response.json());

  try {
    let result = await sendToTelegram({
      chat_id: process.env.CHAT_ID,
      text: htmlText,
      parse_mode: "HTML",
      disable_web_page_preview: true,
    });

    if (
      !result.ok &&
      /parse entities|can't parse/i.test(result.description || "")
    ) {
      result = await sendToTelegram({
        chat_id: process.env.CHAT_ID,
        text: plainText,
        disable_web_page_preview: true,
      });
    }

    if (!result.ok) {
      return res
        .status(502)
        .json({ ok: false, description: result.description });
    }

    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ ok: false, error: "Ошибка сервера" });
  }
}
