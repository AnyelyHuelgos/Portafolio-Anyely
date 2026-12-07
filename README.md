# Página de Anyely Huelgos · Consultora tecnológica

Sitio de una sola página (HTML, CSS y JavaScript, sin compilación) con un chat de contacto que guarda las conversaciones en Supabase y avisa por correo.

## Estructura

```
index.html                         la página
config.js                          URL y clave pública de Supabase (lo único que editas)
assets/chat.js · assets/chat.css   el chat
assets/fonts/ · assets/favicon.svg tipografías e ícono
supabase/schema.sql                tabla y seguridad de los mensajes
supabase/functions/notificar-mensaje/index.ts   aviso por correo
```

## 1. Supabase: crear la tabla (5 min)

1. Crea un proyecto en Supabase (o usa uno tuyo).
2. SQL Editor > New query > pega todo `supabase/schema.sql` > Run.

**Prueba** (simula a un visitante: debe poder enviar y NO poder leer):

```sql
begin;
set local role anon;
insert into public.mensajes_contacto (nombre, necesidad, contacto)
values ('Prueba', 'Quiero una página web', 'prueba@correo.com');
select count(*) as filas_que_ve_el_visitante from public.mensajes_contacto;
commit;
```

Resultado esperado: el insert funciona y `filas_que_ve_el_visitante` da **0** (o un error de permiso al leer, que también está bien).

**Revisar el resultado** (como dueña, ves todo):

```sql
select created_at, nombre, necesidad, contacto, estado
from public.mensajes_contacto
order by created_at desc
limit 10;

-- y borra la fila de prueba:
delete from public.mensajes_contacto where nombre = 'Prueba';
```

## 2. Conectar la página (2 min)

Supabase > Project Settings > API. Copia **Project URL** y la clave **anon public** en `config.js`.
La clave anon es pública por diseño: la seguridad la da la tabla, que solo deja enviar. **Nunca** pongas la clave `service_role` en la página.

## 3. GitHub y despliegue

1. Crea un repositorio nuevo en GitHub (por ejemplo `anyely-huelgos-web`) y sube esta carpeta.
2. Netlify: Add new site > Import from GitHub > elige el repo. Build command: vacío. Publish directory: `.` (la raíz).
   Vercel: Add New > Project > importa el repo > Framework: Other > sin build.
3. Cada vez que hagas push a `main`, la página se actualiza sola.

## 4. Aviso por correo (opcional, 10 min)

1. Crea una cuenta gratis en resend.com y genera una API key.
2. Supabase > Edge Functions > Deploy a new function > Via editor. Nombre: `notificar-mensaje`. Pega `supabase/functions/notificar-mensaje/index.ts`. Desactiva "Verify JWT".
3. Edge Functions > Secrets: agrega `RESEND_API_KEY`, `AVISO_EMAIL` (el correo de tu cuenta de Resend) y `WEBHOOK_SECRET` (una palabra secreta que inventes).
4. Database > Webhooks > Create: tabla `mensajes_contacto`, evento **Insert**, tipo **Supabase Edge Functions**, función `notificar-mensaje`, y agrega el header `x-webhook-secret` con la misma palabra secreta.
5. Escribe en el chat de tu página y revisa tu correo.

## 5. Dónde ver y gestionar los mensajes

Supabase > Table Editor > `mensajes_contacto`. Ahí ves la conversación completa (columna `conversacion`) y puedes cambiar la columna `estado` para seguir cada contacto: nuevo, en_conversacion, calificado, diagnostico, propuesta, cliente, perdido, seguimiento. La columna `notas` es para ti.

Tú respondes por el canal que dejó el visitante (correo o celular).
