export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method Not Allowed" });
  }

  const forwardedHost = req.headers["x-forwarded-host"] || req.headers.host;
  const forwardedProto =
    (req.headers["x-forwarded-proto"] || "https").split(",")[0].trim();
  if (!forwardedHost) {
    return res.status(403).json({ ok: false, error: "Forbidden" });
  }

  try {
    const origin = new URL(req.headers.origin);
    const expectedOrigin = new URL(`${forwardedProto}://${forwardedHost}`);
    if (origin.origin !== expectedOrigin.origin) {
      return res.status(403).json({ ok: false, error: "Forbidden" });
    }
  } catch {
    return res.status(403).json({ ok: false, error: "Forbidden" });
  }

  const contentLength = Number(req.headers["content-length"]);
  if (Number.isFinite(contentLength) && contentLength > 4096) {
    return res.status(413).json({ ok: false, error: "Request Too Large" });
  }

  const body = req.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({ ok: false, error: "Заполните все поля" });
  }

  const { name, email, message } = body;
  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof message !== "string"
  ) {
    return res.status(400).json({ ok: false, error: "Некорректные данные" });
  }

  const cleanName = name.trim();
  const cleanEmail = email.trim();
  const cleanMessage = message.trim();
  if (
    cleanName.length < 2 ||
    cleanName.length > 80 ||
    cleanEmail.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail) ||
    cleanMessage.length < 10 ||
    cleanMessage.length > 2000
  ) {
    return res.status(400).json({ ok: false, error: "Некорректные данные" });
  }

  const escapeHtml = (value = "") =>
    String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");

  const htmlText = [
    "🚨 <b>Новое дело · CBI</b>",
    "",
    `<b>Имя:</b> ${escapeHtml(cleanName)}`,
    `<b>Email:</b> <code>${escapeHtml(cleanEmail)}</code>`,
    "",
    "<b>Сообщение:</b>",
    escapeHtml(cleanMessage),
  ].join("\n");

  const plainText = [
    "Новое дело · CBI",
    "",
    `Имя: ${cleanName}`,
    `Email: ${cleanEmail}`,
    "",
    "Сообщение:",
    cleanMessage,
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
