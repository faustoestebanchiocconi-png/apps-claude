// =========================================================
// Lógica principal de la app
// =========================================================

// Esperamos a que la página termine de cargar antes de usar sus elementos
document.addEventListener('DOMContentLoaded', () => {
  const boton = document.getElementById('boton-probar');
  const mensaje = document.getElementById('mensaje');

  // Al tocar el botón, mostramos un mensaje para comprobar que todo funciona
  boton.addEventListener('click', () => {
    mensaje.textContent = '¡Funciona! Todo listo para empezar.';
  });
});
