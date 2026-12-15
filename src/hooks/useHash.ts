import { useEffect, useState } from 'react'

/** The page address after "#", kept in step with the browser's back and forward buttons. */
export function useHash(): string {
  const [hash, setHash] = useState(() => window.location.hash.slice(1))
  useEffect(() => {
    const update = () => setHash(window.location.hash.slice(1))
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])
  return hash
}
