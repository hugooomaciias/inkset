import { useEffect, useState } from 'react'
import { Signature } from './Signature'

/** Último nombre saludado: la firma se dibuja una vez al abrir la app, no cada vez que se vuelve del editor. */
let greeted: string | null = null

export function Greeting({ name, className = '' }: { name: string; className?: string }) {
  const [first] = useState(() => greeted !== name)
  useEffect(() => {
    greeted = name
  }, [name])
  return (
    <p className={`text-greeting text-ink-soft ${className}`}>
      Hola, <Signature text={name} animate={first} className="text-wine" />
    </p>
  )
}
