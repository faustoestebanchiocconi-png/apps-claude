// =========================================================
// Conexión con Supabase (donde se guardan los datos)
// Usamos "fetch", que viene con el navegador: no hace falta
// ninguna librería externa.
// =========================================================

// Dirección del proyecto y clave PÚBLICA. Esta clave se puede
// mostrar: los datos están protegidos con Row Level Security
// y solo los ve el usuario autorizado.
const SUPABASE_URL = 'https://aincwkkvkqqbssktoazs.supabase.co';
const SUPABASE_CLAVE_PUBLICA = 'sb_publishable_StwFtGFETpbusU_xT369aQ_3LHnH728';
const CLAVE_SESION = 'kyntra-sesion';

// ---------- Sesión (quién está conectado) ----------

function leerSesion() {
  try { return JSON.parse(localStorage.getItem(CLAVE_SESION)); } catch (e) { return null; }
}

function guardarSesion(datos) {
  // expires_in viene en segundos; guardamos el momento exacto en que vence
  const sesion = {
    accessToken: datos.access_token,
    refreshToken: datos.refresh_token,
    vence: Date.now() + datos.expires_in * 1000,
    email: datos.user && datos.user.email
  };
  localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
  return sesion;
}

function cerrarSesion() {
  localStorage.removeItem(CLAVE_SESION);
}

// Traduce los errores de Supabase a mensajes entendibles
function mensajeDeError(datos) {
  const texto = (datos && (datos.msg || datos.error_description || datos.message || datos.error)) || '';
  if (/invalid login credentials/i.test(texto)) return 'El mail o la contraseña no son correctos.';
  if (/email not confirmed/i.test(texto)) return 'Todavía no confirmaste tu mail. Buscá el correo de Supabase y tocá el link.';
  if (/already registered/i.test(texto)) return 'Ese mail ya tiene cuenta. Usá "Entrar".';
  if (/password/i.test(texto)) return 'La contraseña tiene que tener al menos 6 caracteres.';
  if (/rate limit/i.test(texto)) return 'Demasiados intentos. Esperá unos minutos y probá de nuevo.';
  return 'Algo salió mal: ' + (texto || 'sin conexión');
}

// Pedido genérico al servicio de login de Supabase
async function pedidoAuth(ruta, cuerpo) {
  const respuesta = await fetch(SUPABASE_URL + '/auth/v1/' + ruta, {
    method: 'POST',
    headers: { apikey: SUPABASE_CLAVE_PUBLICA, 'Content-Type': 'application/json' },
    body: JSON.stringify(cuerpo)
  });
  const datos = await respuesta.json().catch(() => ({}));
  if (!respuesta.ok) throw new Error(mensajeDeError(datos));
  return datos;
}

// Entrar con mail y contraseña
async function entrar(email, contrasena) {
  const datos = await pedidoAuth('token?grant_type=password', { email, password: contrasena });
  return guardarSesion(datos);
}

// Crear cuenta. Supabase manda un mail para confirmarla.
async function crearCuenta(email, contrasena) {
  const datos = await pedidoAuth('signup', { email, password: contrasena });
  // Si la confirmación por mail está apagada, ya viene con sesión
  return datos.access_token ? guardarSesion(datos) : null;
}

// Devuelve una sesión vigente, renovándola si está por vencer
async function sesionVigente() {
  const sesion = leerSesion();
  if (!sesion) return null;
  if (Date.now() < sesion.vence - 60 * 1000) return sesion;
  try {
    const datos = await pedidoAuth('token?grant_type=refresh_token', { refresh_token: sesion.refreshToken });
    return guardarSesion(datos);
  } catch (e) {
    cerrarSesion();
    return null;
  }
}

// ---------- Datos (tablas) ----------

// Pedido a la base de datos. "consulta" es la parte después de /rest/v1/
async function pedidoDatos(consulta, opciones = {}) {
  const sesion = await sesionVigente();
  if (!sesion) throw new Error('SIN_SESION');
  const respuesta = await fetch(SUPABASE_URL + '/rest/v1/' + consulta, {
    method: opciones.metodo || 'GET',
    headers: {
      apikey: SUPABASE_CLAVE_PUBLICA,
      Authorization: 'Bearer ' + sesion.accessToken,
      'Content-Type': 'application/json',
      Prefer: 'return=representation'
    },
    body: opciones.cuerpo ? JSON.stringify(opciones.cuerpo) : undefined
  });
  if (respuesta.status === 401) { cerrarSesion(); throw new Error('SIN_SESION'); }
  const datos = await respuesta.json().catch(() => null);
  if (!respuesta.ok) throw new Error(mensajeDeError(datos));
  return datos;
}
