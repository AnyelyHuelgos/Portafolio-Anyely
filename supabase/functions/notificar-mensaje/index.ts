// Edge Function: te manda un correo cada vez que alguien escribe por el chat.
// La llama un Database Webhook de Supabase al insertar en mensajes_contacto.
// Variables (Supabase > Edge Functions > Secrets):
//   RESEND_API_KEY  -> tu clave de resend.com (plan gratis)
//   AVISO_EMAIL     -> el correo donde quieres recibir los avisos (el mismo de tu cuenta de Resend)
//   WEBHOOK_SECRET  -> una palabra secreta que inventes; la misma va en el header del webhook

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Método no permitido", { status: 405 });

  const secreto = Deno.env.get("WEBHOOK_SECRET");
  if (!secreto || req.headers.get("x-webhook-secret") !== secreto) {
    return new Response("No autorizado", { status: 401 });
  }

  const payload = await req.json().catch(() => null);
  const m = payload?.record;
  if (!m) return new Response("Sin datos", { status: 400 });

  const fecha = new Date(m.created_at).toLocaleString("es-CO", { timeZone: "America/Bogota" });
  const texto = [
    `Nuevo mensaje desde tu página (${fecha})`,
    "",
    `Nombre y negocio: ${m.nombre}`,
    `Necesidad: ${m.necesidad}`,
    `Contacto: ${m.contacto}`,
    `Detalle: ${m.detalle ?? "—"}`,
    "",
    "La conversación completa está en Supabase > Table Editor > mensajes_contacto.",
  ].join("\n");

  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${Deno.env.get("RESEND_API_KEY")}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "Chat de tu página <onboarding@resend.dev>",
      to: [Deno.env.get("AVISO_EMAIL")],
      subject: `Nuevo mensaje: ${String(m.nombre).slice(0, 60)}`,
      text: texto,
    }),
  });

  if (!r.ok) return new Response(`Error al enviar el correo: ${await r.text()}`, { status: 502 });
  return new Response("ok");
});
