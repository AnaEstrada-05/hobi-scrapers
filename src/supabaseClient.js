import { WebSocket } from 'ws';
import { createClient } from '@supabase/supabase-js';

// @supabase/supabase-js inicializa un cliente Realtime que requiere WebSocket
// global, ausente en Node < 22. Lo poblamos antes de crear el cliente.
globalThis.WebSocket = globalThis.WebSocket ?? WebSocket;

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  throw new Error(
    'Faltan SUPABASE_URL y/o SUPABASE_SERVICE_ROLE_KEY en el entorno. ' +
    'Defínelas en .env (local) o como GitHub Secrets (CI).'
  );
}

// Cliente con privilegios de servicio: evade RLS para actualizar catálogos.
// Sin persistencia de sesión: el proceso es efímero (SPEC §7).
export const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
