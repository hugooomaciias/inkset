/** Fuentes de Google Fonts, servidas desde la propia app (paquetes @fontsource) para que funcionen sin conexión. */
import '@fontsource/fraunces/latin-400.css'
import '@fontsource/fraunces/latin-400-italic.css'
import '@fontsource/fraunces/latin-700.css'
import '@fontsource/fraunces/latin-700-italic.css'
import '@fontsource/nunito/latin-400.css'
import '@fontsource/nunito/latin-400-italic.css'
import '@fontsource/nunito/latin-700.css'
import '@fontsource/nunito/latin-700-italic.css'
import '@fontsource/playfair-display/latin-400.css'
import '@fontsource/playfair-display/latin-400-italic.css'
import '@fontsource/playfair-display/latin-700.css'
import '@fontsource/playfair-display/latin-700-italic.css'
import '@fontsource/lora/latin-400.css'
import '@fontsource/lora/latin-400-italic.css'
import '@fontsource/lora/latin-700.css'
import '@fontsource/lora/latin-700-italic.css'
import '@fontsource/eb-garamond/latin-400.css'
import '@fontsource/eb-garamond/latin-400-italic.css'
import '@fontsource/eb-garamond/latin-700.css'
import '@fontsource/eb-garamond/latin-700-italic.css'
import '@fontsource/libre-baskerville/latin-400.css'
import '@fontsource/libre-baskerville/latin-400-italic.css'
import '@fontsource/libre-baskerville/latin-700.css'
import '@fontsource/libre-baskerville/latin-700-italic.css'
import '@fontsource/quicksand/latin-400.css'
import '@fontsource/quicksand/latin-700.css'
import '@fontsource/caveat/latin-400.css'
import '@fontsource/caveat/latin-700.css'
import '@fontsource/dancing-script/latin-400.css'
import '@fontsource/dancing-script/latin-700.css'
import '@fontsource/amatic-sc/latin-400.css'
import '@fontsource/amatic-sc/latin-700.css'
import '@fontsource/great-vibes/latin-400.css'
import '@fontsource/pacifico/latin-400.css'
import '@fontsource/special-elite/latin-400.css'
import '@fontsource/abril-fatface/latin-400.css'

export interface FontOption {
  family: string
  bold: boolean
  italic: boolean
}

export const FONTS: FontOption[] = [
  { family: 'Playfair Display', bold: true, italic: true },
  { family: 'Lora', bold: true, italic: true },
  { family: 'EB Garamond', bold: true, italic: true },
  { family: 'Libre Baskerville', bold: true, italic: true },
  { family: 'Fraunces', bold: true, italic: true },
  { family: 'Abril Fatface', bold: false, italic: false },
  { family: 'Special Elite', bold: false, italic: false },
  { family: 'Nunito', bold: true, italic: true },
  { family: 'Quicksand', bold: true, italic: false },
  { family: 'Caveat', bold: true, italic: false },
  { family: 'Dancing Script', bold: true, italic: false },
  { family: 'Great Vibes', bold: false, italic: false },
  { family: 'Pacifico', bold: false, italic: false },
  { family: 'Amatic SC', bold: true, italic: false },
]

export const DEFAULT_FONT = 'Playfair Display'

export function fontOption(family: string): FontOption {
  return FONTS.find((f) => f.family === family) ?? FONTS[0]
}
