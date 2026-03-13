// ===============================
// ⏰ MÓDULO RECORDATORIOS
// ===============================

import { supabase } from './supabaseClient.js'
import { protegerRuta } from './auth.js'

protegerRuta()

// ===============================
// 🚀 INICIAR
// ===============================
window.addEventListener("DOMContentLoaded", async ()=>{
  await cargarRecordatorios()
  iniciarRelojAlertas()
})

// ===============================
// ➕ CREAR RECORDATORIO
// ===============================
const form = document.getElementById("formRecordatorio")

if(form){
  form.addEventListener("submit", async (e)=>{
    e.preventDefault()

    const actividad = document.getElementById("actividad").value
    const fecha = document.getElementById("fecha").value
    const hora = document.getElementById("hora").value
    const prioridad = document.getElementById("prioridad").value

    const { error } = await supabase
      .from("recordatorios")
      .insert([{
        actividad,
        fecha,
        hora,
        prioridad,
        estado: "Pendiente"
      }])

    if(error){
      alert("Error al guardar")
      return
    }

    form.reset()
    await cargarRecordatorios()
  })
}

// ===============================
// 📋 CARGAR TABLA
// ===============================
async function cargarRecordatorios(){
  const { data, error } = await supabase
    .from("recordatorios")
    .select("*")
    .order("fecha",{ascending:true})

  if(error || !data) return

  const tabla = document.getElementById("tablaRecordatorios")
  const filtro = document.getElementById("filtroEstado")?.value || "todos"

  tabla.innerHTML=""

  data
    .filter(r=> filtro==="todos" || r.estado===filtro)
    .forEach(r=>{
      tabla.innerHTML += `
        <tr>
          <td>${r.actividad}</td>
          <td>${r.fecha}</td>
          <td>${r.hora}</td>
          <td>${badgePrioridad(r.prioridad)}</td>
          <td>${badgeEstado(r.estado)}</td>
          <td>
            <button onclick="toggleEstado(${r.id},'${r.estado}')">✔</button>
            <button onclick="eliminar(${r.id})">🗑</button>
          </td>
        </tr>
      `
    })
}

// ===============================
// 🎨 BADGES
// ===============================
function badgePrioridad(p){
  if(p==="Alta") return '<span class="badge warn">Alta</span>'
  if(p==="Media") return '<span class="badge mid">Media</span>'
  return '<span class="badge ok">Baja</span>'
}

function badgeEstado(e){
  return e==="Completado"
    ? '<span class="badge ok">Completado</span>'
    : '<span class="badge warn">Pendiente</span>'
}

// ===============================
// 🔁 CAMBIAR ESTADO
// ===============================
window.toggleEstado = async function(id,estadoActual){
  const nuevoEstado = estadoActual==="Pendiente"
    ? "Completado"
    : "Pendiente"

  await supabase
    .from("recordatorios")
    .update({estado:nuevoEstado})
    .eq("id",id)

  await cargarRecordatorios()
}

// ===============================
// 🗑 ELIMINAR
// ===============================
window.eliminar = async function(id){
  if(!confirm("¿Eliminar recordatorio?")) return

  await supabase
    .from("recordatorios")
    .delete()
    .eq("id",id)

  await cargarRecordatorios()
}

// ===============================
// 🔎 FILTRO
// ===============================
const filtroEstado = document.getElementById("filtroEstado")
if(filtroEstado){
  filtroEstado.addEventListener("change", cargarRecordatorios)
}

// ===============================
// 🔔 ALERTAS AUTOMÁTICAS
// ===============================
function iniciarRelojAlertas(){
  setInterval(async ()=>{
    const ahora = new Date()
    const hoy = ahora.toISOString().split("T")[0]
    const horaActual = ahora.toTimeString().slice(0,5)

    const { data } = await supabase
      .from("recordatorios")
      .select("*")
      .eq("fecha",hoy)
      .eq("hora",horaActual)
      .eq("estado","Pendiente")

    if(data && data.length){
      data.forEach(r=>{
        alert("🔔 Recordatorio: " + r.actividad)
      })
    }

  },60000) // cada minuto
}