# Inkset

Editor para diseñar *Kindle inserts*: láminas impresas que se colocan dentro de una carcasa
transparente, en la parte trasera de un Kindle. Funciona en el móvil y en el ordenador.

## Estado

- [x] **Fase 1.** Editor con plantillas, guardado en el dispositivo y exportación a PDF y PNG.
- [ ] **Fase 2.** Supabase: cuenta, diseños en la nube y biblioteca de stickers.
- [ ] **Fase 3.** App instalable, quitar el fondo de las fotos y varios inserts por A4.

Por ahora los diseños se guardan solo en el navegador donde se crean. Si se borran los datos del
navegador, se pierden.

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
| `npm run preview` | Sirve `dist/` para revisarlo |

### Probar en el móvil

1. Conecta el móvil y el ordenador a la misma wifi.
2. Ejecuta `npm run dev:movil`.
3. Abre en el móvil la dirección que aparece como `Network`, por ejemplo `http://192.168.1.20:5173`.

Si no carga, permite Node.js en el cortafuegos de Windows para redes privadas. El botón «Compartir»
solo aparece con HTTPS, así que en la red local hay que usar «Descargar».

## Medidas

Están en [`src/data/kindleModels.ts`](src/data/kindleModels.ts). El insert mide 1,5 mm menos que el
dispositivo en ancho y en alto (`INSERT_CLEARANCE_MM`).

**El radio de las esquinas es una estimación**, porque Amazon no lo publica. Conviene medir la carcasa
y corregirlo en ese archivo, o en cada diseño desde «Tamaño».

## Imprimir

Imprime siempre al **100 % («tamaño real»)**, sin «ajustar a la página». Antes de gastar papel bueno,
haz una prueba en papel normal y mídela con una regla.

## Variables de entorno

La fase 1 no necesita ninguna. Los archivos `.env` están excluidos de git.

## Desplegar en Vercel

1. En [vercel.com](https://vercel.com), elige **Add New → Project** e importa el repositorio.
2. Vercel detecta Vite. Deja `npm run build` como comando y `dist` como carpeta de salida.
3. Pulsa **Deploy**. Cada push a `main` volverá a desplegar la web.

`vercel.json` ya redirige todas las rutas a `index.html`, necesario para abrir un diseño por su dirección.

## Estructura

```
src/
  data/         Modelos de Kindle, fuentes y paletas
  types/        Formato de un diseño (todo en milímetros)
  store/        Estado del editor e historial de deshacer
  lib/          Unidades, geometría, imágenes y base de datos local
    export/     PDF, PNG y miniaturas
  hooks/        Gestos, autoguardado y atajos de teclado
  components/
    editor/     Lienzo y paneles
    ui/         Botones, campos, diálogos y panel inferior
  pages/        Mis diseños y editor
```

El lienzo y la exportación comparten `src/lib/konvaConfig.ts`, para que lo impreso coincida con lo que
se ve en pantalla.
