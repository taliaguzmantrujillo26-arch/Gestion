// ===============================
// 📊 DASHBOARD PRINCIPAL
// ===============================

import { supabase } from './supabaseClient.js'
import { protegerRuta, usuarioActual } from './auth.js'

protegerRuta()

let chartTipo
let chartPiso

// Colores de la clínica
const coloresClinica = ['#1E90FF','#32CD32','#FFD700','#FF4500','#8A2BE2','#FF69B4']


// ===============================
// 🚀 INICIAR DASHBOARD
// ===============================
window.addEventListener("DOMContentLoaded", async () => {

  await mostrarUsuario()

  await cargarKPIs()

  await cargarGraficos()

  actualizarActividad()

  setInterval(actualizarActividad,60000)

})


// ===============================
// 👤 MOSTRAR USUARIO
// ===============================
async function mostrarUsuario(){

  const user = await usuarioActual()

  const el = document.getElementById("nombreUsuario")

  if(el && user){
    el.textContent = user.email
  }

}


// ===============================
// 📌 KPIs
// ===============================
async function cargarKPIs(){

  const { data, error } = await supabase
  .from("residuos")
  .select("peso")

  if(error || !data) return

  const totalKg = data.reduce((sum,r)=> sum + (r.peso || 0),0)

  const totalReg = data.length

  const residuos = document.getElementById("statResiduos")
  const ropa = document.getElementById("statRopa")

  if(residuos){
    residuos.textContent = totalKg.toFixed(1) + " kg"
  }

  if(ropa){
    ropa.textContent = totalReg
  }

}


// ===============================
// 📊 GRÁFICOS
// ===============================
async function cargarGraficos(){

  const { data, error } = await supabase
  .from("residuos")
  .select("tipo,piso,peso")

  if(error || !data) return

  graficoPorTipo(data)

  graficoPorPiso(data)

}


// ===============================
// ♻️ RESIDUOS POR TIPO
// ===============================
function graficoPorTipo(registros){

  const totales = {}

  registros.forEach(r=>{

    const tipo = r.tipo || "Sin tipo"

    totales[tipo] = (totales[tipo] || 0) + (r.peso || 0)

  })

  const ctx = document.getElementById("chartTipo")

  if(!ctx) return

  if(chartTipo) chartTipo.destroy()

  chartTipo = new Chart(ctx,{

    type:'bar',

    data:{
      labels:Object.keys(totales),
      datasets:[{
        label:'Kg por tipo',
        data:Object.values(totales),
        backgroundColor: coloresClinica.slice(0,Object.keys(totales).length),
        borderRadius:6
      }]
    },

    options:{
      responsive:true,
      plugins:{
        legend:{display:false},
        title:{
          display:true,
          text:'Residuos por Tipo'
        }
      },
      scales:{
        y:{
          beginAtZero:true
        }
      }
    }

  })

}


// ===============================
// 🏢 RESIDUOS POR PISO
// ===============================
function graficoPorPiso(registros){

  const pisos = {1:0,2:0,3:0,4:0,5:0,6:0}

  registros.forEach(r=>{

    const piso = r.piso

    if(pisos[piso] !== undefined){
      pisos[piso] += (r.peso || 0)
    }

  })

  const ctx = document.getElementById("chartPiso")

  if(!ctx) return

  if(chartPiso) chartPiso.destroy()

  chartPiso = new Chart(ctx,{

    type:'bar',

    data:{
      labels:["Piso 1","Piso 2","Piso 3","Piso 4","Piso 5","Piso 6"],
      datasets:[{
        label:'Kg por piso',
        data:Object.values(pisos),
        backgroundColor: coloresClinica.slice(0,6),
        borderRadius:6
      }]
    },

    options:{
      responsive:true,
      plugins:{
        legend:{display:false},
        title:{
          display:true,
          text:'Residuos por Piso'
        }
      },
      scales:{
        y:{
          beginAtZero:true
        }
      }
    }

  })

}


// ===============================
// 🕒 ACTIVIDAD RECIENTE
// ===============================
function calcularTiempo(fecha){

  const ahora = new Date()

  const evento = new Date(fecha)

  const diff = Math.floor((ahora - evento) / 1000)

  const minutos = Math.floor(diff / 60)

  const horas = Math.floor(minutos / 60)

  const dias = Math.floor(horas / 24)

  if(minutos < 1) return "Hace unos segundos"

  if(minutos < 60) return `Hace ${minutos} min`

  if(horas < 24) return `Hace ${horas} h`

  return `Hace ${dias} días`

}


function actualizarActividad(){

  const items = document.querySelectorAll("#actividad li")

  items.forEach(item=>{

    const fecha = item.dataset.time

    const span = item.querySelector(".time")

    if(fecha && span){
      span.textContent = calcularTiempo(fecha)
    }

  })

}