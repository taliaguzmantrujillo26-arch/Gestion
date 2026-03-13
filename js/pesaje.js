// ===============================
// 👕 MÓDULO PESAJE DE ROPA POR SERVICIO
// ===============================

import { supabase } from './supabaseClient.js'
import { protegerRuta } from './auth.js'

protegerRuta()

let chartLimpia
let chartSucia

// ===============================
// 🚀 INICIAR
// ===============================
window.addEventListener("DOMContentLoaded", async ()=>{
  await cargarKPIs()
  await cargarTablas()
  await cargarGraficas()
})

// ===============================
// ➕ REGISTRAR PESAJE
// ===============================
const form = document.getElementById("formPesaje")

if(form){
  form.addEventListener("submit", async (e)=>{
    e.preventDefault()

    const fecha = document.getElementById("fecha").value
    const servicio = document.getElementById("servicio").value
    const tipo = document.getElementById("tipo").value // limpia | sucia
    const peso = parseFloat(document.getElementById("peso").value)

    const { error } = await supabase
      .from("pesaje_ropa")
      .insert([{ fecha, servicio, tipo, peso }])

    if(error){
      alert("Error al guardar")
      return
    }

    form.reset()
    await cargarKPIs()
    await cargarTablas()
    await cargarGraficas()
  })
}

// ===============================
// 📊 KPIs
// ===============================
async function cargarKPIs(){
  const { data, error } = await supabase
    .from("pesaje_ropa")
    .select("tipo,peso")

  if(error || !data) return

  const total = data.length
  const limpiaKg = suma(data.filter(d=>d.tipo==="limpia").map(d=>d.peso))
  const suciaKg = suma(data.filter(d=>d.tipo==="sucia").map(d=>d.peso))

  document.getElementById("kpiTotalPesajes").textContent = total
  document.getElementById("kpiKgLimpia").textContent = limpiaKg.toFixed(1)+" kg"
  document.getElementById("kpiKgSucia").textContent = suciaKg.toFixed(1)+" kg"
}

function suma(arr){
  return arr.reduce((a,b)=>a+b,0)
}

// ===============================
// 📋 TABLAS
// ===============================
async function cargarTablas(){
  const { data, error } = await supabase
    .from("pesaje_ropa")
    .select("*")
    .order("fecha",{ascending:false})

  if(error || !data) return

  const tablaLimpia = document.getElementById("tablaLimpia")
  const tablaSucia = document.getElementById("tablaSucia")

  tablaLimpia.innerHTML=""
  tablaSucia.innerHTML=""

  data.forEach(r=>{
    const fila = `
      <tr>
        <td>${r.fecha}</td>
        <td>${r.servicio}</td>
        <td>${r.peso} kg</td>
      </tr>
    `
    if(r.tipo==="limpia") tablaLimpia.innerHTML += fila
    if(r.tipo==="sucia") tablaSucia.innerHTML += fila
  })
}

// ===============================
// 📈 GRÁFICAS POR SERVICIO
// ===============================
async function cargarGraficas(){
  const { data, error } = await supabase
    .from("pesaje_ropa")
    .select("servicio,tipo,peso")

  if(error || !data) return

  graficoPorTipo(data,"limpia")
  graficoPorTipo(data,"sucia")
}

function graficoPorTipo(registros,tipo){
  const totales = {}

  registros
    .filter(r=>r.tipo===tipo)
    .forEach(r=>{
      totales[r.servicio] = (totales[r.servicio]||0) + r.peso
    })

  const ctx = document.getElementById(
    tipo==="limpia" ? "chartLimpia" : "chartSucia"
  )

  const chartRef = tipo==="limpia" ? chartLimpia : chartSucia
  if(chartRef) chartRef.destroy()

  const nuevoChart = new Chart(ctx,{
    type:'bar',
    data:{
      labels:Object.keys(totales),
      datasets:[{
        label:`Kg ropa ${tipo} por servicio`,
        data:Object.values(totales),
        borderRadius:6
      }]
    },
    options:{
      responsive:true,
      plugins:{legend:{display:false}},
      scales:{y:{beginAtZero:true}}
    }
  })

  if(tipo==="limpia") chartLimpia = nuevoChart
  else chartSucia = nuevoChart
}

// ===============================
// 📤 EXPORTAR POWERPOINT
// ===============================
window.exportarPPTPesaje = async function(){
  const pptx = new PptxGenJS()

  const slide1 = pptx.addSlide()
  slide1.addText("Pesaje de Ropa Limpia",{x:1,y:0.5,fontSize:18})
  slide1.addImage({
    data: document.getElementById("chartLimpia").toDataURL("image/png"),
    x:1,y:1,w:8,h:4.5
  })

  const slide2 = pptx.addSlide()
  slide2.addText("Pesaje de Ropa Sucia",{x:1,y:0.5,fontSize:18})
  slide2.addImage({
    data: document.getElementById("chartSucia").toDataURL("image/png"),
    x:1,y:1,w:8,h:4.5
  })

  pptx.writeFile("Reporte_Pesaje_Ropa_por_Servicio.pptx")
}