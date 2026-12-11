import { useEffect, useRef, useState } from 'react'
import { cutOut, NothingFoundError, type Cutout } from '../lib/removeBackground'

export type CutoutState =
  | { step: 'ask'; error?: string }
  | { step: 'working'; label: string; fraction: number | null }
  | { step: 'done'; cutout: Cutout }

/** Quita el fondo de una foto, contando cómo va. */
export function useCutout(photo: Blob) {
  const [state, setState] = useState<CutoutState>({ step: 'ask' })
  const controller = useRef<AbortController | null>(null)
  useEffect(() => () => controller.current?.abort(), [])

  /** Devuelve el recorte, o `null` si se cancela o no se puede. */
  const start = async (): Promise<Cutout | null> => {
    const abort = new AbortController()
    controller.current = abort
    setState({ step: 'working', label: 'Preparando la foto…', fraction: null })
    try {
      const cutout = await cutOut(
        photo,
        (m) =>
          !abort.signal.aborted &&
          setState(
            m.type === 'downloading'
              ? { step: 'working', label: 'Descargando el recortador…', fraction: m.fraction }
              : { step: 'working', label: 'Recortando… Puede tardar hasta un minuto.', fraction: null },
          ),
        abort.signal,
      )
      if (abort.signal.aborted) return null
      setState({ step: 'done', cutout })
      return cutout
    } catch (e) {
      if (abort.signal.aborted) return null
      console.warn('[recorte]', e)
      const error =
        e instanceof NothingFoundError
          ? 'No se distingue nada que recortar en esta foto. Prueba con otra en la que destaque más.'
          : navigator.onLine
            ? 'No se ha podido quitar el fondo. Puede que a este dispositivo le falte memoria o que el navegador sea antiguo.'
            : 'La primera vez hace falta conexión para descargar el recortador.'
      setState({ step: 'ask', error })
      return null
    }
  }

  const cancel = () => {
    controller.current?.abort()
    setState({ step: 'ask' })
  }
  return { state, start, cancel }
}
