import {
  combinePresetAndAppleSplashScreens,
  defineConfig,
  minimal2023Preset,
  type AppleDeviceName,
} from '@vite-pwa/assets-generator/config'

// Genera los iconos y las pantallas de inicio de iOS: npm run iconos
const CREAM = '#f7f0e3'
const background = { fit: 'contain', background: CREAM } as const

const devices: AppleDeviceName[] = [
  'iPhone 16 Pro Max',
  'iPhone 16 Pro',
  'iPhone Air',
  'iPhone 15 Pro Max',
  'iPhone 15',
  'iPhone 14',
  'iPhone 13 mini',
  'iPhone 11 Pro Max',
  'iPhone 11',
  'iPhone SE 4.7"',
  'iPad Pro 12.9"',
  'iPad Pro 11"',
  'iPad Air 10.9"',
  'iPad 10.2"',
]

export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: combinePresetAndAppleSplashScreens(
    {
      ...minimal2023Preset,
      transparent: { ...minimal2023Preset.transparent, padding: 0 },
      maskable: { ...minimal2023Preset.maskable, padding: 0.2, resizeOptions: background },
      apple: { ...minimal2023Preset.apple, padding: 0.1, resizeOptions: background },
    },
    {
      padding: 0.6,
      resizeOptions: background,
      linkMediaOptions: { log: true, addMediaScreen: true, basePath: '/', xhtml: true },
      png: { compressionLevel: 9, quality: 60 },
      name: (landscape, size) => `splash/${landscape ? 'h' : 'v'}-${size.width}x${size.height}.png`,
    },
    devices,
  ),
  images: ['public/favicon.svg'],
})
