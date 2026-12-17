// =========================================================
// Cálculos del panel: fechas, períodos y ganancia
// =========================================================

// Devuelve la fecha en horario de Argentina con formato "AAAA-MM-DD"
function fechaArgentina(fecha) {
  // 'en-CA' da justo el formato AAAA-MM-DD
  return fecha.toLocaleDateString('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' });
}

// Resta días a una fecha "AAAA-MM-DD" y devuelve otra en el mismo formato
function restarDias(fechaTexto, dias) {
  const f = new Date(fechaTexto + 'T12:00:00Z'); // mediodía para evitar saltos de horario
  f.setUTCDate(f.getUTCDate() - dias);
  return f.toISOString().slice(0, 10);
}

// Calcula desde y hasta qué fecha mirar según el período elegido
function rangoDelPeriodo(periodo) {
  const hasta = fechaArgentina(new Date());
  let desde = hasta;
  if (periodo === 'semana') desde = restarDias(hasta, 6); // hoy + 6 días anteriores
  if (periodo === 'mes') desde = hasta.slice(0, 8) + '01'; // el día 1 del mes actual
  return { desde, hasta };
}

// Suma todo y calcula la ganancia neta.
// pedidos y gastoMeta ya vienen filtrados por fecha.
// ajustes = { dolar, envio }
function calcularResumen(pedidos, gastoMeta, ajustes) {
  const sumar = (lista, campo) => lista.reduce((suma, fila) => suma + Number(fila[campo]), 0);

  const ventas = sumar(pedidos, 'total');
  const costoProductos = sumar(pedidos, 'costo_productos');
  const comisiones = sumar(pedidos, 'comision_mp');
  const envios = pedidos.length * ajustes.envio;
  const metaUSD = sumar(gastoMeta, 'gasto_usd');
  const metaPesos = metaUSD * ajustes.dolar;

  const ganancia = ventas - costoProductos - envios - comisiones - metaPesos;

  return {
    cantidadPedidos: pedidos.length,
    ventas, costoProductos, envios, comisiones, metaUSD, metaPesos, ganancia,
    // Si no hubo gasto o ventas no se puede dividir: devolvemos null
    roas: metaPesos > 0 ? ventas / metaPesos : null,
    margen: ventas > 0 ? ganancia / ventas : null,
    gananciaPorPedido: pedidos.length > 0 ? ganancia / pedidos.length : null
  };
}
