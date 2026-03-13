// ===============================
// 🔐 AUTENTICACIÓN COMPLETA
// ===============================

import { supabase } from './supabaseClient.js'

// ===============================
// 📌 INICIAR SESIÓN
// ===============================
const loginForm = document.getElementById("loginForm")

if (loginForm) {

loginForm.addEventListener("submit", async (e)=>{

e.preventDefault()

const email = document.getElementById("loginEmail")?.value.trim()
const password = document.getElementById("loginPassword")?.value.trim()
const msg = document.getElementById("loginError")

if(!email || !password){
msg.textContent="⚠ Complete todos los campos"
return
}

msg.textContent="Ingresando..."

const { error } = await supabase.auth.signInWithPassword({
email,
password
})

if(error){
msg.textContent="❌ Correo o contraseña incorrectos"
return
}


setTimeout(()=>{
window.location.href="dashboard.html"
},800)

})

}

// ===============================
// 📝 REGISTRO
// ===============================
const registroForm=document.getElementById("registroForm")

if(registroForm){

registroForm.addEventListener("submit",async(e)=>{

e.preventDefault()

const nombre=document.getElementById("regNombre")?.value.trim()
const email=document.getElementById("regEmail")?.value.trim()
const password=document.getElementById("regPassword")?.value.trim()
const msg=document.getElementById("regMsg")

if(!nombre || !email || !password){
msg.textContent="⚠ Complete todos los campos"
return
}

msg.textContent="Creando cuenta..."

const { data, error } = await supabase.auth.signUp({
email,
password,
options:{
emailRedirectTo: window.location.origin + "/login.html"
}
})

if(error){
msg.textContent="❌ "+error.message
return
}

if(!data.user){
msg.textContent="⚠ Usuario creado pero falta confirmación por correo"
return
}

// ===============================
// GUARDAR PERFIL
// ===============================
const { error: errorPerfil } = await supabase
.from("usuarios")
.insert([
{
id:data.user.id,
nombre:nombre,
rol:"usuario"
}
])

if(errorPerfil){
msg.textContent="⚠ Usuario creado pero error guardando perfil"
return
}

msg.textContent="✅ Cuenta creada. Revisa tu correo para confirmar."

registroForm.reset()

})

}

// ===============================
// 🚪 CERRAR SESIÓN
// ===============================
export async function logout(){

await supabase.auth.signOut()

window.location.href="login.html"

}

// ===============================
// 🔒 PROTEGER RUTAS
// ===============================
export async function protegerRuta(){

const { data } = await supabase.auth.getSession()

if(!data.session){
window.location.href="login.html"
}

}

// ===============================
// 👤 USUARIO ACTUAL
// ===============================
export async function usuarioActual(){

const { data } = await supabase.auth.getUser()

return data.user

}

// ===============================
// 🔄 REDIRIGIR SI YA ESTÁ LOGUEADO
// ===============================
export async function redirigirSiLogueado(){

const { data } = await supabase.auth.getSession()

if(data.session){
window.location.href="dashboard.html"
}

}