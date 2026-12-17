// =========================================================
// Lógica de la pantalla: login, panel y ajustes
// =========================================================

// Formatos de número en estilo argentino
const formatoPesos = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 });
const formatoDolares = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 });
const pesos = (n) => formatoPesos.format(n);
const fechaCorta = (f) => f.slice(8, 10) + '/' + f.slice(5, 7); // "AAAA-MM-DD" → "DD/MM"

// Atajos
const $ = (id) => document.getElementById(id);
const escribir = (id, texto) => { $(id).textContent = texto; };

// Lo que la app tiene cargado en memoria
const estado = {
  periodo: 'hoy',
  ajustes: { dolar: 1700, envio: 25000 },
  pedidos: [],
  gastoMeta: []
};

// ---------- Cambiar de pantalla ----------

function mostrarLogin(mensaje) {
  $('pantalla-login').hidden = false;
  $('pantalla-panel').hidden = true;
  $('acciones').hidden = true;
  escribir('login-mensaje', mensaje || '');
}

async function mostrarPanel() {
  $('pantalla-login').hidden = true;
  $('pantalla-panel').hidden = false;
  $('acciones').hidden = false;
  await cargarDatos();
}

// ---------- Traer datos de Supabase ----------

async function cargarDatos() {
  escribir('panel-mensaje', 'Cargando…');
  try {
    // Traemos desde lo más viejo que podamos necesitar (inicio de mes o hace 7 días)
    const hoy = fechaArgentina(new Date());
    const inicioMes = hoy.slice(0, 8) + '01';
    const hace7 = restarDias(hoy, 6);
    const desde = inicioMes < hace7 ? inicioMes : hace7;

    const [config, pedidos, gastoMeta] = await Promise.all([
      pedidoDatos('configuracion?select=dolar,envio&id=eq.1'),
      pedidoDatos('pedidos?select=fecha,total,costo_productos,comision_mp,es_prueba&fecha=gte.' + desde),
      pedidoDatos('gasto_meta?select=fecha,gasto_usd,es_prueba&fecha=gte.' + desde)
    ]);

    // Si no vino la configuración, el usuario no está autorizado
    if (!config.length) {
      escribir('panel-mensaje', 'Tu usuario no tiene permiso para ver este panel.');
      return;
    }
    estado.ajustes = { dolar: Number(config[0].dolar), envio: Number(config[0].envio) };
    estado.pedidos = pedidos;
    estado.gastoMeta = gastoMeta;

    // El aviso de "datos de prueba" se ve solo si hay alguno
    $('aviso-prueba').hidden = !pedidos.concat(gastoMeta).some((f) => f.es_prueba);
    escribir('panel-mensaje', '');
    dibujarPanel();
  } catch (e) {
    if (e.message === 'SIN_SESION') return mostrarLogin('Tu sesión venció. Entrá de nuevo.');
    escribir('panel-mensaje', e.message);
  }
}

// ---------- Dibujar los números ----------

function dibujarPanel() {
  const rango = rangoDelPeriodo(estado.periodo);
  const enRango = (fila) => fila.fecha >= rango.desde && fila.fecha <= rango.hasta;
  const r = calcularResumen(estado.pedidos.filter(enRango), estado.gastoMeta.filter(enRango), estado.ajustes);

  escribir('rango', rango.desde === rango.hasta
    ? 'Hoy, ' + fechaCorta(rango.hasta)
    : 'Del ' + fechaCorta(rango.desde) + ' al ' + fechaCorta(rango.hasta));

  escribir('kpi-ganancia', pesos(r.ganancia));
  $('kpi-ganancia').classList.toggle('negativo', r.ganancia < 0);
  escribir('kpi-margen', r.margen === null ? 'Sin ventas en este período' : 'Margen: ' + Math.round(r.margen * 100) + '% de las ventas');

  escribir('kpi-ventas', pesos(r.ventas));
  escribir('kpi-pedidos', r.cantidadPedidos + (r.cantidadPedidos === 1 ? ' pedido' : ' pedidos'));
  escribir('kpi-meta', pesos(r.metaPesos));
  escribir('kpi-meta-usd', formatoDolares.format(r.metaUSD) + ' a ' + pesos(estado.ajustes.dolar));
  escribir('kpi-roas', r.roas === null ? '—' : r.roas.toFixed(2).replace('.', ','));
  escribir('kpi-por-pedido', r.gananciaPorPedido === null ? '—' : pesos(r.gananciaPorPedido));

  escribir('d-ventas', pesos(r.ventas));
  escribir('d-producto', pesos(r.costoProductos));
  escribir('d-envio', pesos(r.envios));
  escribir('d-comision', pesos(r.comisiones));
  escribir('d-meta', pesos(r.metaPesos));
  escribir('d-ganancia', pesos(r.ganancia));
}

// ---------- Botones y formularios ----------

document.addEventListener('DOMContentLoaded', async () => {
  // Login: entrar o crear cuenta
  async function usarFormulario(accion) {
    const email = $('login-email').value.trim();
    const contrasena = $('login-contrasena').value;
    if (!email || contrasena.length < 6) {
      return escribir('login-mensaje', 'Completá el mail y una contraseña de al menos 6 caracteres.');
    }
    escribir('login-mensaje', accion === 'crear' ? 'Creando la cuenta…' : 'Entrando…');
    try {
      if (accion === 'crear') {
        const sesion = await crearCuenta(email, contrasena);
        if (!sesion) {
          return escribir('login-mensaje', 'Listo. Te mandamos un mail para confirmar la cuenta: tocá el link y después volvé acá y tocá "Entrar".');
        }
      } else {
        await entrar(email, contrasena);
      }
      $('login-contrasena').value = '';
      await mostrarPanel();
    } catch (e) {
      escribir('login-mensaje', e.message);
    }
  }
  $('form-login').addEventListener('submit', (ev) => { ev.preventDefault(); usarFormulario('entrar'); });
  $('boton-crear').addEventListener('click', () => usarFormulario('crear'));

  // Salir
  $('boton-salir').addEventListener('click', () => { cerrarSesion(); mostrarLogin(); });

  // Botones de período: Hoy / 7 días / Este mes
  document.querySelectorAll('.periodo').forEach((boton) => {
    boton.addEventListener('click', () => {
      document.querySelectorAll('.periodo').forEach((b) => b.classList.remove('activo'));
      boton.classList.add('activo');
      estado.periodo = boton.dataset.periodo;
      dibujarPanel();
    });
  });

  // Ajustes: abrir, cancelar y guardar (se guardan en Supabase, así se ven igual en todos tus dispositivos)
  const ventanaAjustes = $('ajustes');
  $('boton-ajustes').addEventListener('click', () => {
    $('campo-dolar').value = estado.ajustes.dolar;
    $('campo-envio').value = estado.ajustes.envio;
    escribir('ajustes-mensaje', '');
    ventanaAjustes.showModal();
  });
  $('boton-cancelar').addEventListener('click', () => ventanaAjustes.close());
  $('form-ajustes').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const nuevos = { dolar: Number($('campo-dolar').value), envio: Number($('campo-envio').value) };
    if (!(nuevos.dolar > 0) || !(nuevos.envio >= 0)) return escribir('ajustes-mensaje', 'Revisá los valores.');
    escribir('ajustes-mensaje', 'Guardando…');
    try {
      await pedidoDatos('configuracion?id=eq.1', { metodo: 'PATCH', cuerpo: { ...nuevos, actualizado: new Date().toISOString() } });
      estado.ajustes = nuevos;
      ventanaAjustes.close();
      dibujarPanel();
    } catch (e) {
      escribir('ajustes-mensaje', e.message === 'SIN_SESION' ? 'Tu sesión venció. Entrá de nuevo.' : e.message);
    }
  });

  // Al abrir la app: si ya entraste antes, vamos directo al panel
  const sesion = await sesionVigente();
  if (sesion) mostrarPanel(); else mostrarLogin();
});
