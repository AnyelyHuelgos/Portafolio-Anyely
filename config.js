// Datos de tu proyecto en Supabase.
// Los encuentras en Supabase > Project Settings > API Keys.
// Usa la "Publishable key" (empieza por sb_publishable_).
// La clave publishable (antes "anon") es pública: está pensada para ir en la página.
// La tabla solo permite que los visitantes ENVÍEN mensajes; nadie puede leerlos desde la página.
// NUNCA pongas aquí la "Secret key" (sb_secret_) ni la "service_role".
window.CHAT_CONFIG = {
  supabaseUrl: "https://TU-PROYECTO.supabase.co",
  supabaseAnonKey: "sb_publishable_TU-CLAVE",
  tabla: "mensajes_contacto"
};
