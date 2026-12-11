import { useEffect, useState } from 'react'
import { loadAssetImage } from '../lib/images'

export function useAssetImage(assetId: string | null): HTMLImageElement | null {
  const [state, setState] = useState<{ id: string; image: HTMLImageElement } | null>(null)
  useEffect(() => {
    if (!assetId) return
    let alive = true
    loadAssetImage(assetId).then(
      (image) => alive && setState({ id: assetId, image }),
      () => undefined,
    )
    return () => {
      alive = false
    }
  }, [assetId])
  return state && state.id === assetId ? state.image : null
}
