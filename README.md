# Inkset

Editor para diseñar *Kindle inserts*: láminas impresas que se colocan dentro de una carcasa
transparente, en la parte trasera de un Kindle. Funciona en el móvil y en el ordenador.

## Estado

- [x] **Fase 1.** Editor con plantillas, guardado en el dispositivo y exportación a PDF y PNG.
- [x] **Fase 2.** Supabase: cuenta, diseños en la nube y biblioteca de stickers.
- [x] **Fase 3.** App instalable, quitar el fondo de las fotos y varios inserts por A4.

Al abrir la app sale una portada para acceder o continuar sin cuenta.

Sin cuenta, los diseños se guardan solo en el navegador donde se crean: si se borran sus datos, se
pierden. Con cuenta, se guardan también en Supabase.

La primera vez que se accede con una cuenta, la app pregunta el nombre y qué Kindle tiene. Desde
entonces «Nuevo diseño» usa sus medidas. Las dos cosas se cambian en el botón de la cuenta. Se guardan en los
datos del usuario de Supabase (`user_metadata`), así que no necesitan ninguna tabla.

## Instalación

Hace falta Node.js 22.12 o posterior.

```
npm install
npm run dev
```

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo en el ordenador |
| `npm run dev:movil` | Igual, pero accesible desde la red local |
| `npm test` | Pruebas |
| `npm run build` | Comprueba los tipos y genera `dist/` |
| `npm run preview` | Sirve `dist/` para revisarlo, con la instalación y el modo sin conexión |
| `npm run iconos` | Genera los iconos y las pantallas de inicio a partir de `public/favicon.svg` |

### Probar en el móvil

1. Conecta el móvil y el ordenador a la misma wifi.
2. Ejecuta `npm run dev:movil`.
3. Abre en el móvil la dirección que aparece como `Network`, por ejemplo `http://192.168.1.20:5173`.

Si no carga, permite Node.js en el cortafuegos de Windows para redes privadas. El botón «Compartir»
solo aparece con HTTPS, así que en la red local hay que usar «Descargar». Por el mismo motivo, instalar
la app y usarla sin conexión solo se puede probar en el móvil con la versión desplegada en Vercel.

## Instalar la app

Abre la dirección de Vercel en el móvil:

- **Android y ordenador (Chrome, Edge o Brave):** pulsa «Instalar» en la pantalla principal. Si el navegador no
  abre su propio aviso, la app explica cómo hacerlo desde el menú.
- **iPhone y iPad (Safari):** «Compartir» → «Añadir a pantalla de inicio».

En iOS la app instalada no comparte los datos con Safari. Para no perder de vista los diseños que ya
tengas, entra antes en tu cuenta en los dos sitios.

Después de abrirla una vez con conexión, se puede diseñar y exportar sin ella. Cuando hay una versión
nueva, la app avisa y se actualiza al pulsar «Actualizar».

## Plantillas

«Nuevo diseño» abre una biblioteca con más de 80 plantillas: destacados, las cuatro estaciones, novela romántica,
novela fantástica y dark romance. Cada una se puede personalizar en el editor o usar tal cual, y se adapta a
las medidas del Kindle. También se puede empezar con el lienzo en blanco.

Al usarla, la plantilla se copia como un diseño normal: cada dibujo y cada texto es una capa que se puede
mover, cambiar o borrar.

Los dibujos son propios y están hechos por código, en SVG. «Destacados» se inspira en varias sagas, pero no
usa portadas, logotipos, ilustraciones ni citas de los libros. Para añadir una plantilla:

1. Escribe su función en el archivo de su categoría, en `src/templates/`. Recibe el tamaño de la página y
   devuelve el fondo y las capas.
2. Usa las piezas de `kit.ts`, `plants.ts`, `things.ts`, `creatures.ts` y `stickers.ts`. `stick` les pone el
   borde blanco de pegatina.
3. Los dibujos hechos con `piece` llevan un nombre y unas palabras clave: salen en el panel «Stickers» del editor,
   tanto en los de esa plantilla como en el buscador. Los hechos con `art`, no.
4. No escribas texto dentro de un dibujo: usa `txt`, para que se pueda editar y salga con su fuente.

## Patrones de fondo

En «Fondo → Patrón». La lista y las combinaciones de colores están en
[`src/data/patterns.ts`](src/data/patterns.ts): para añadir una figura basta con su trazado SVG en un cuadro de
1 × 1 y su nombre en `PatternId`. Se dibujan en [`src/lib/pattern.ts`](src/lib/pattern.ts).

## Quitar el fondo de una foto

Al subir una foto en «Stickers», la app pregunta cómo se quiere:

- **Sticker**: le quita el fondo y le pone un borde blanco. Se coloca en el diseño y queda en «Mis stickers».
- **Imagen**: se coloca en el diseño tal cual.

A una imagen ya colocada se le puede quitar solo el fondo, con «Sin fondo».

- Se hace en el propio dispositivo: la foto no se envía a ningún servidor.
- La primera vez se descargan unos 60 MB desde `staticimgly.com`. Después queda guardado y funciona sin
  conexión.
- Tarda unos 15 segundos en un ordenador y puede pasar del minuto en un móvil. En móviles con poca
  memoria puede fallar.

Las cabeceras `Cross-Origin-*` de `vercel.json` permiten usar varios hilos; sin ellas tarda el doble. A
cambio, el navegador bloquea los recursos de otros dominios que no lo autoricen expresamente.

## Medidas

Están en [`src/data/kindleModels.ts`](src/data/kindleModels.ts). El insert mide 1,5 mm menos que el
dispositivo en ancho y en alto (`INSERT_CLEARANCE_MM`).

**El radio de las esquinas es una estimación**, porque Amazon no lo publica. Conviene medir la carcasa
y corregirlo en ese archivo, o en cada diseño desde «Exportar → Cambiar el tamaño».

## Imprimir

Sin impresora se puede comprobar en «Exportar → Comprobar a tamaño real»: se ajusta la escala de la pantalla
con una tarjeta bancaria (85,6 × 53,98 mm) o una regla, y después se pone la funda encima del diseño. La
escala se guarda en el navegador para cada pantalla y nivel de zoom.

Imprime siempre al **100 % («tamaño real»)**, sin «ajustar a la página». Antes de gastar papel bueno,
haz una prueba en papel normal y mídela con una regla.

Para aprovechar el papel, elige **Exportar → Hoja A4**. Puedes combinar varios diseños y copias; la app los
reparte en las menos hojas posibles y añade marcas de corte. De casi todos los modelos caben dos por hoja;
del Scribe, uno.

## Configurar Supabase

Sin Supabase la app funciona, pero guarda solo en el dispositivo y no muestra «Acceder».

### 1. Crear el proyecto

1. Entra en [supabase.com/dashboard](https://supabase.com/dashboard) y pulsa **New project**.
2. Elige nombre, contraseña de la base de datos (guárdala) y una región europea.

### 2. Ejecutar la migración

1. Abre **SQL Editor → New query**.
2. Pega el contenido de
   [`supabase/migrations/20261211120000_designs_y_almacenamiento.sql`](supabase/migrations/20261211120000_designs_y_almacenamiento.sql)
   y pulsa **Run**.
3. Comprueba que existen la tabla `designs` (**Table Editor**) y los buckets privados `stickers` y
   `design-assets` (**Storage**).

Con la CLI de Supabase, en su lugar: `npx supabase login`, `npx supabase link` y `npx supabase db push`.

### 3. Direcciones de la app

En **Authentication → URL Configuration**:

- **Site URL**: la dirección de Vercel, por ejemplo `https://inkset.vercel.app`.
- **Redirect URLs**: añade `https://inkset.vercel.app/**`, `http://localhost:5173/**` y, para probar en el
  móvil, la de tu red local, por ejemplo `http://192.168.1.20:5173/**`.

### 4. Correo

El correo incluido en Supabase solo sirve para pruebas: envía unos pocos mensajes por hora y solo a
miembros del proyecto. Para que entre cualquier otra persona hace falta un SMTP propio:

1. Crea una cuenta en un servicio de envío, por ejemplo [Brevo](https://www.brevo.com), y verifica el
   remitente.
2. Copia sus datos SMTP en **Authentication → Emails → SMTP Settings** y activa **Enable custom SMTP**.
3. En **Authentication → Emails → Templates**, edita **Magic Link** y también **Confirm signup**, que es
   el que puede recibir alguien la primera vez. En los dos:

   ```html
   <h2>Entra en Inkset</h2>
   <p>Tu código es:</p>
   <p style="font-size: 28px; letter-spacing: 6px"><strong>{{ .Token }}</strong></p>
   <p>También puedes <a href="{{ .ConfirmationURL }}">entrar con este enlace</a>.</p>
   ```

El código es necesario en el iPhone: el enlace se abre en Safari, que no comparte la sesión con la app
instalada en la pantalla de inicio.

### 5. Variables de entorno

Copia `.env.example` como `.env.local`, rellénalo y reinicia el servidor:

| Variable | Dónde está |
| --- | --- |
| `VITE_SUPABASE_URL` | **Settings → Data API → Project URL** |
| `VITE_SUPABASE_ANON_KEY` | **Settings → API Keys → Publishable key** (o la antigua `anon`) |

Son públicas: cualquiera puede verlas en el navegador y los datos los protegen las reglas de la
migración. **No uses nunca aquí la clave `secret` ni la `service_role`**, que se saltan esas reglas.

### 6. Cerrar el registro (recomendado)

Cuando las personas que vayan a usar la app hayan entrado una vez, desactiva **Allow new users to sign
up** en la configuración de **Authentication**. Así nadie más podrá crear cuentas.

Los proyectos gratuitos de Supabase se pausan si pasan un tiempo sin usarse. No se pierde nada: se
reactivan desde el panel, y mientras tanto los diseños siguen disponibles en cada dispositivo.

### Cómo se sincroniza

- Todo se guarda primero en el dispositivo y se sube después, así que se puede diseñar sin conexión.
- Al entrar, los diseños que ya había en el dispositivo pasan a la cuenta.
- Si un diseño cambia en dos dispositivos a la vez, se conservan las dos versiones.
- Al cerrar la sesión se borra del dispositivo lo que ya está en la cuenta.

## Desplegar en Vercel

1. En [vercel.com](https://vercel.com), elige **Add New → Project** e importa el repositorio.
2. Vercel detecta Vite. Deja `npm run build` como comando y `dist` como carpeta de salida.
3. En **Environment Variables**, añade `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.
4. Pulsa **Deploy**. Cada push a `main` volverá a desplegar la web.

Después, pon la dirección definitiva en Supabase (paso 3 de su configuración). Si cambias una variable,
vuelve a desplegar para que se aplique.

`vercel.json` ya añade las cabeceras necesarias y redirige todas las rutas a `index.html`, necesario para abrir un diseño por su dirección.

## Estructura

```
src/
  templates/    Plantillas de la biblioteca y los dibujos con los que se montan
  data/         Modelos de Kindle, fuentes y paletas
  types/        Formato de un diseño (todo en milímetros)
  store/        Estado del editor, historial de deshacer y cuenta
  lib/          Unidades, geometría, imágenes, base de datos local y sincronización
    export/     PDF, hojas A4, PNG y miniaturas
  hooks/        Gestos, autoguardado y atajos de teclado
  components/
    editor/     Lienzo y paneles
    templates/  Vistas previas de las plantillas
    ui/         Botones, campos, diálogos y panel inferior
  pages/        Portada, mis diseños, plantillas, editor y acceso
supabase/
  migrations/   Tabla, buckets y reglas de acceso
```

El lienzo y la exportación comparten `src/lib/konvaConfig.ts`, para que lo impreso coincida con lo que
se ve en pantalla.

## Licencia

Inkset se publica con licencia [AGPL-3.0](LICENSE). El recorte de fotos usa [`@imgly/background-removal`](https://github.com/imgly/background-removal-js), con
la misma licencia: quien use la app a través de la red tiene derecho a obtener su código fuente.
