// ===============================
// ☁️ CONEXIÓN A SUPABASE
// ===============================

// Librería oficial Supabase (modo navegador)
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm'

// ===============================
// 🔑 CONFIGURACIÓN DEL PROYECTO
// ===============================

// ⚠️ REEMPLAZA con tus datos reales
const SUPABASE_URL = 'https://bpwklgqeskisfiavuehj.supabase.co'
const SUPABASE_ANON_KEY = 'sb_publishable_10PZlD18i9eYks0rF0_f9g_NigNq4GK'

// ===============================
// 🚀 CREAR CLIENTE
// ===============================
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,     // Mantener sesión iniciada
    autoRefreshToken: true,   // Renovar token automático
    detectSessionInUrl: true  // Detectar login por enlace de correo
  }
})

// ===============================
// 🧪 PRUEBA DE CONEXIÓN (OPCIONAL)
// ===============================
export async function probarConexion(){
  const { data, error } = await supabase.from('usuarios').select('id').limit(1)

  if(error){
    console.error("❌ Error conectando a Supabase:", error.message)
    return false
  }

  console.log("✅ Conexión exitosa a Supabase")
  return true
}