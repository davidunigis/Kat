# Carlos — prototipo funcional

Prototipo de **Carlos** (nombre provisional; si pasa a ser marca, hay que verificarlo en IMPI/OMPI): una web app para que un negocio cree su catálogo de productos (fotos, precio, descripción) y lo comparta con un enlace. Sus clientes lo ven desde el celular y piden por WhatsApp.

La demo está pensada para **locatarios y mayoristas de la Central de Abasto de México**: frutas, verduras, chiles, granos y hierbas, con precio por kilo, caja, costal o manojo, y pedido mínimo.

Es HTML + CSS + JavaScript puro. **No hay que instalar nada** (ni Node, ni npm).

## Cómo abrirlo en Visual Studio Code

**Opción 1 — Live Server (recomendada)**
1. Abre la carpeta `markanza` (el nombre de la carpeta no cambia) en VS Code (`Archivo → Abrir carpeta`).
2. Instala la extensión **Live Server** (de Ritwick Dey).
3. Clic derecho en `index.html` → **Open with Live Server**.
4. Se abre en `http://127.0.0.1:5500`. Para verlo en tu celular, abre esa dirección con la IP de tu computador (misma red Wi‑Fi).

**Opción 2 — sin extensiones**
Haz doble clic en `index.html`. También funciona, porque no necesita servidor.

## Qué puedes probar

| Pantalla | Qué hace |
|---|---|
| **Inicio** | Presentación. Botón **“Ver una demo de la Central de Abasto”** carga una tienda de muestra (Frutas y Verduras Don Beto) con 11 productos y fotos reales. |
| **Bienvenida** | 3 pasos: nombre del negocio → WhatsApp → color y logo. |
| **Productos** | Panel con estadísticas, buscador, categorías, marcar *Disponible/Agotado*, duplicar y eliminar. |
| **Crear / editar producto** | Subir varias fotos (arrastrando o desde el celular), elegir portada, nombre, precio, **unidad de venta** (kg, caja, costal, manojo…), **pedido mínimo**, categoría y descripción. Vista previa en vivo. |
| **Mi negocio** | Nombre, frase, WhatsApp, moneda, color, logo y dirección. Vista previa en un teléfono. |
| **Compartir** | Enlace con botón de copiar, mensaje listo para WhatsApp, **código QR descargable** y vista del cliente. |
| **Catálogo público** (`#/c/<nombre>`) | Lo que ve el cliente final: búsqueda, categorías, galería de fotos y botón **“Pedir por WhatsApp”** con un mensaje de cotización ya escrito (producto, precio y unidad). |

Las **estadísticas** (visitas y mensajes por WhatsApp) cuentan de verdad: abre tu catálogo con “Abrir como cliente” y verás subir los números en el panel.

## Cómo está organizado

```
markanza/
├── index.html            Página única; carga todo lo demás
├── css/styles.css        Todos los estilos
├── js/
│   ├── utils.js          Ayudas: plantillas seguras, compresión de fotos, precios y unidades…
│   ├── demo-photos.js    Fotos de Unsplash de la demo (enlaces y créditos)
│   ├── store.js          Datos (aquí se cambiará localStorage por la base de datos)
│   ├── ui.js             Iconos, avisos (toast) y ventanas de confirmación
│   ├── views-catalog.js  Catálogo público (lo que ve el cliente final)
│   ├── views-admin.js    Inicio, bienvenida, panel, editor, mi negocio y compartir
│   └── app.js            Navegación entre pantallas
└── vendor/qrcode.js      Librería de códigos QR (MIT, Kazuhiko Arase)
```

## Diseño: Google Fonts

- **Tipografía:** [Jost](https://fonts.google.com/specimen/Jost). Identidad visual: estilo de la propuesta A de la ronda 3 de Kanasta, con el nombre Carlos (`brand/carlos/`): grafito `#17181A`, terracota `#B5532F`, marfil `#F7F3EA`.
- **Iconos:** [Material Symbols Rounded](https://fonts.google.com/icons). Para usar otro icono, busca su nombre en esa página y agrégalo en `js/ui.js` (objeto `ICONS`).
- Se cargan desde internet (`<link>` en `index.html`), así que **necesitas conexión** para verlos bien.

## Fotos de la demo

Las fotos de los productos de ejemplo son de [Unsplash](https://unsplash.com) y se cargan desde su servidor (también necesitan internet). Si una foto no carga, se muestra una imagen neutra. Los créditos están en [`CREDITS.md`](CREDITS.md) y aparecen en el detalle de cada producto.

## Limitaciones de este prototipo (a propósito)

- **Los datos se guardan solo en tu navegador** (`localStorage`). El enlace del catálogo funciona solo en el navegador donde lo creaste; en la versión real lo abrirá cualquiera.
- No hay cuentas de usuario ni contraseña.
- Las fotos se reducen y comprimen (≈900 px) para caber en el almacenamiento del navegador (unos 5 MB). Verás un aviso si se llena.
- El número de WhatsApp de la demo es ficticio, y los precios y productos son de ejemplo.
- En *Mi negocio → Opciones del prototipo* puedes descargar una copia de tus datos, cargarla o borrar todo.

## Siguiente fase: versión real

Casi todo el trabajo está en `js/store.js`. Para pasar a producción:

1. **Supabase** (gratis para empezar): tablas `negocios` y `productos`, login por correo/Google y *Storage* para las fotos.
2. Reemplazar las funciones de `store.js` por llamadas a Supabase (mismos nombres, así las pantallas casi no cambian).
3. Publicar en **Cloudflare Pages** o **Vercel** con una dirección tipo `markanza.com/<negocio>` que abra cualquier persona.
4. Más adelante: planes de pago, importar productos desde Excel, dominio propio y estadísticas por producto.
