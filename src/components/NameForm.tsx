import { useState, type FormEvent } from 'react'
import { cleanName, MAX_NAME_LENGTH } from '../lib/profile'
import { Button } from './ui/Button'
import { Spinner } from './ui/icons'

interface Props {
  initial?: string | null
  saving: boolean
  submitLabel: string
  onSubmit: (name: string) => void
}

export function NameForm({ initial, saving, submitLabel, onSubmit }: Props) {
  const [text, setText] = useState(initial ?? '')
  const name = cleanName(text)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (name && !saving) onSubmit(name)
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <label className="block font-semibold">
        Nombre
        <input
          className="input mt-2 font-normal"
          autoComplete="given-name"
          autoCapitalize="words"
          autoFocus
          maxLength={MAX_NAME_LENGTH}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </label>
      <Button type="submit" variant="primary" className="w-full" disabled={!name || saving}>
        {saving && <Spinner className="animate-spin" />} {submitLabel}
      </Button>
    </form>
  )
}
