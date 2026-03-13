// ===============================
// 🧪 MÓDULO MEDICIONES AMBIENTALES
// ===============================

import { supabase } from './supabaseClient.js'
import { protegerRuta } from './auth.js'

protegerRuta()

let chartPH
let chartCloro

// ===============================
// 🚀 INICIAR
// ===============================
window.addEventListener("DOMContentLoaded", async ()=>{
  await cargarKPIs()
  await cargarTabla()
  await cargarGraficas()
})

// ===============================
// ➕ REGISTRAR MEDICIÓN
// ===============================
const form = document.getElementById("formMediciones")

if(form){
  form.addEventListener("submit", async (e)=>{
    e.preventDefault()

    const fecha = document.getElementById("fecha").value
    const piso = parseInt(document.getElementById("piso").value)
    const ph = parseFloat(document.getElementById("ph").value)
    const cloro = parseFloat(document.getElementById("cloro").value)

    const { error } = await supabase
      .from("mediciones")
      .insert([{ fecha, piso, ph, cloro }])

    if(error){
      alert("Error al guardar")
      return
    }

    form.reset()
    await cargarKPIs()
    await cargarTabla()
    await cargarGraficas()
  })
}

// ===============================
// 📊 KPIs
// ===============================
async function cargarKPIs(){
  const { data, error } = await supabase
    .from("mediciones")
    .select("ph,cloro")

  if(error || !data) return

  const total = data.length
  const promPH = promedio(data.map(d=>d.ph))
  const promCloro = promedio(data.map(d=>d.cloro))

  document.getElementById("kpiTotalMed").textContent = total
  document.getElementById("kpiPromPH").textContent = promPH.toFixed(2)
  document.getElementById("kpiPromCloro").textContent = promCloro.toFixed(2)
}

function promedio(arr){
  if(!arr.length) return 0
  return arr.reduce((a,b)=>a+b,0)/arr.length
}

// ===============================
// 📋 TABLA
// ===============================
async function cargarTabla(){
  const { data, error } = await supabase
    .from("mediciones")
    .select("*")
    .order("fecha",{ascending:false})

  if(error || !data) return

  const tabla = document.getElementById("tablaMediciones")
  if(!tabla) return

  tabla.innerHTML=""

  data.forEach(r=>{
    tabla.innerHTML += `
      <tr>
        <td>${r.fecha}</td>
        <td>Piso ${r.piso}</td>
        <td>${r.ph}</td>
        <td>${r.cloro} ppm</td>
      </tr>
    `
  })
}

// ===============================
// 📈 GRÁFICAS
// ===============================
async function cargarGraficas(){
  const { data, error } = await supabase
    .from("mediciones")
    .select("piso,ph,cloro")

  if(error || !data) return

  graficoPH(data)
  graficoCloro(data)
}

// 🧪 pH por piso
function graficoPH(registros){
  const pisos = {1:[],2:[],3:[],4:[],5:[],6:[]}

  registros.forEach(r=>{
    pisos[r.piso].push(r.ph)
  })

  const promedios = Object.values(pisos).map(arr=>promedio(arr))

  const ctx = document.getElementById("chartPH")
  if(chartPH) chartPH.destroy()

  chartPH = new Chart(ctx,{
    type:'bar',
    data:{
      labels:["P1","P2","P3","P4","P5","P6"],
      datasets:[{
        label:"Promedio pH",
        data:promedios,
        borderRadius:6
      }]
    },
    options:{
      responsive:true,
      scales:{y:{beginAtZero:true}}
    }
  })
}

// 🧴 Cloro por piso
function graficoCloro(registros){
  const pisos = {1:[],2:[],3:[],4:[],5:[],6:[]}

  registros.forEach(r=>{
    pisos[r.piso].push(r.cloro)
  })

  const promedios = Object.values(pisos).map(arr=>promedio(arr))

  const ctx = document.getElementById("chartCloro")
  if(chartCloro) chartCloro.destroy()

  chartCloro = new Chart(ctx,{
    type:'bar',
    data:{
      labels:["P1","P2","P3","P4","P5","P6"],
      datasets:[{
        label:"Promedio Cloro (ppm)",
        data:promedios,
        borderRadius:6
      }]
    },
    options:{
      responsive:true,
      scales:{y:{beginAtZero:true}}
    }
  })
}