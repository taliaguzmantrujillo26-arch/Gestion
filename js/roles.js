// ===============================
// 👥 CONTROL DE ROLES DE USUARIO
// ===============================

import { supabase } from './supabaseClient.js'
import { protegerRuta, usuarioActual } from './auth.js'

protegerRuta()

let perfilUsuario = null

// ===============================
// 🚀 INICIAR
// ===============================
window.addEventListener("DOMContentLoaded", async ()=>{
  await cargarPerfil()
  aplicarPermisosUI()
})

// ===============================
// 👤 CARGAR PERFIL Y ROL
// ===============================
async function cargarPerfil(){
  const user = await usuarioActual()
  if(!user) return

  const { data, error } = await supabase
    .from("usuarios")
    .select("nombre,rol")
    .eq("id", user.id)
    .single()

  if(error || !data) return

  perfilUsuario = data

  // Mostrar nombre
  const elNombre = document.getElementById("nombreUsuario")
  if(elNombre){
    elNombre.textContent = data.nombre
  }

  // Mostrar rol
  const elRol = document.getElementById("rolUsuario")
  if(elRol){
    elRol.textContent = data.rol.toUpperCase()
  }
}

// ===============================
// 🔐 APLICAR PERMISOS EN UI
// ===============================
function aplicarPermisosUI(){
  if(!perfilUsuario) return

  // Elementos solo admin
  const soloAdmin = document.querySelectorAll(".solo-admin")

  if(perfilUsuario.rol !== "admin"){
    soloAdmin.forEach(el=> el.style.display="none")
  }
}

// ===============================
// 🚫 PROTEGER PÁGINA SOLO ADMIN
// ===============================
export async function soloAdmin(){
  const user = await usuarioActual()
  if(!user) return

  const { data } = await supabase
    .from("usuarios")
    .select("rol")
    .eq("id", user.id)
    .single()

  if(!data || data.rol !== "admin"){
    alert("Acceso solo para administradores")
    window.location.href = "../dashboard.html"
  }
}

// ===============================
// ❓ SABER SI ES ADMIN
// ===============================
export async function esAdmin(){
  const user = await usuarioActual()
  if(!user) return false

  const { data } = await supabase
    .from("usuarios")
    .select("rol")
    .eq("id", user.id)
    .single()

  return data?.rol === "admin"
}