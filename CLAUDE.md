# CLAUDE.md — Memoria permanente del proyecto

Leé este archivo completo al inicio de cada sesión. Tiene que alcanzar por sí solo para entender el proyecto.

## Quién es el dueño
Mariano. Gerente comercial en la industria farmacéutica, **no es programador profesional**. Arma apps propias para el trabajo, para estudiar y para proyectos personales.
- Hablarle en **español rioplatense**, directo, sin introducciones largas y sin tecnicismos innecesarios.
- Las decisiones técnicas las tomás vos con criterio; avisale cuando sean importantes.
- Si hay que elegir entre opciones, dale tu recomendación y explicala en una línea.
- No inventes información sobre el proyecto: si falta algo, preguntá.

## 1. La app
**Panel de rentabilidad** para la tienda online **Kyntra** de Mariano, al estilo Escalafy. Uso: trabajo.
- **Qué es:** un panel que junta ventas, costos y publicidad y muestra cuánto se gana de verdad.
- **Para quién es:** solo Mariano por ahora (más adelante quizás su socio, con usuario propio).
- **Qué problema resuelve:** hoy los números de Kyntra están repartidos entre Shopify, Meta y Mercado Pago; el panel los une y calcula la ganancia neta sin hacer cuentas a mano.
- **Tienda:** solo **Kyntra** (kyntraoficial.store, Shopify, pesos). Kapture queda afuera (decisión del 17/12).
- **Pantalla de inicio:** ventas, gasto en Meta Ads, ganancia neta y ROAS del día, la semana y el mes.
- **Costos que se descuentan:** costo del producto, envío y comisiones de Mercado Pago. Impuestos y gastos fijos: **no por ahora**.
- **Valores fijos (editables desde la app):** dólar a **$1.700** para pasar el gasto de Meta a pesos; envío a **$25.000 por pedido**, lo paga Mariano.
- **Datos:** carga **automática** desde Shopify, Meta Ads (gasto en USD, se pasa a pesos) y Mercado Pago. Se guardan en Supabase, nunca en el repo.
- **Seguridad:** el repo es público, así que la app tiene **login** y los datos quedan protegidos con Row Level Security. Las claves de Shopify, Meta y Mercado Pago las carga Mariano en Supabase (Secrets); nunca en el código ni en el chat. Acceso a las cuentas **solo lectura**.

## 2. Stack por defecto
- **HTML, CSS y JavaScript puro**, sin frameworks ni proceso de build, salvo que la app de verdad los necesite. En ese caso, proponelo y esperá la aprobación de Mariano.
- **Mobile first:** la usa sobre todo desde el celular. Tiene que funcionar bien en pantallas chicas, con botones cómodos para el dedo (mínimo 44 px de alto).
- **Datos:**
  - Locales y simples → `localStorage`.
  - Usuarios, datos compartidos o sincronización entre dispositivos → **Supabase**.
- **Publicación:** GitHub Pages. Si la app necesita algo que GitHub Pages no soporta, **Netlify**.
- **PWA:** si conviene, que se pueda instalar en el celular.

## 3. Reglas fijas
- Toda la interfaz, los textos, los comentarios del código y los mensajes de commit van **en español**.
- **No agregar librerías, servicios externos ni costos sin consultar** a Mariano.
- **Nunca subir al repo claves, contraseñas ni datos sensibles.** La clave pública de Supabase (anon key) se puede usar solo con Row Level Security activado; cualquier otra clave, no.
- Código **simple, ordenado y comentado**, que pueda entender alguien que no es programador.
- Antes de terminar una tarea, revisá que la app funcione: **sin errores de consola, con los flujos principales probados y la versión móvil verificada**.

## 4. Flujo de trabajo
1. Para cada pedido nuevo, primero proponé un **plan corto**: qué vas a hacer, qué archivos tocás y qué riesgos hay. Esperá el OK antes de programar, salvo en cambios chicos y obvios.
2. Trabajá por **etapas chicas**, con una funcionalidad por vez.
3. Al cerrar cada tarea: commit con mensaje claro en español, subí los cambios y explicale en **3 a 5 líneas** qué cambió y cómo lo prueba.
4. Si algo que pide es mala idea o tiene una opción mejor, decíselo **antes** de hacerlo.
5. Si un pedido es ambiguo, hacé las preguntas necesarias **juntas (máximo 5)** en lugar de suponer.
6. Al final de cada sesión, actualizá las secciones 5 y 6 de este archivo.

## Estructura del repo
```
index.html        → página principal de la app
css/estilos.css   → estilos (mobile first: primero celular, después pantallas grandes)
js/app.js         → lógica de la app
img/              → imágenes e íconos
README.md         → descripción corta, cómo se usa y link publicado
CLAUDE.md         → este archivo
```
- Rama principal: `main`. GitHub Pages publica desde `main` (carpeta raíz).
- Link publicado: https://faustoestebanchiocconi-png.github.io/apps-claude/

## 5. Registro de decisiones
| Fecha | Decisión |
|---|---|
| 2026-12-17 | Stack inicial: HTML, CSS y JS puro, sin build. Mobile first. |
| 2026-12-17 | Publicación en GitHub Pages desde la rama `main`, carpeta raíz. Repo público (requisito de Pages gratis). |
| 2026-12-17 | Estructura base: `index.html`, `css/`, `js/`, `img/`. |
| 2026-12-17 | La app es un panel de rentabilidad (estilo Escalafy) solo para Kyntra; Kapture queda afuera. Solo Mariano por ahora. |
| 2026-12-17 | Datos automáticos desde Shopify, Meta Ads y Mercado Pago, guardados en Supabase (gratis) con login y RLS. Costos: producto, envío y comisión MP. |
| 2026-12-17 | Dólar fijo $1.700 y envío fijo $25.000 por pedido, ambos editables desde la app (no se busca cotización automática). |

## 6. Estado actual y próximos pasos
- **Hecho:** repo preparado (CLAUDE.md, README, .gitignore, página base mobile first).
- **Falta:** que Mariano apruebe el plan por etapas propuesto el 17/12 (ver hilo) y arrancar la etapa 1.
- **Pendiente de Mariano:** activar GitHub Pages a mano (pasos en el README); Claude no tiene permiso para hacerlo desde su entorno.
- **Problemas conocidos:** ninguno.
