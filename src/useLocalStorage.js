import { useEffect, useState } from 'react'

// Like useState, but the value is saved in the browser so it survives a refresh.
// `clean` checks whatever was saved before the app uses it (see safety.js).
export function useLocalStorage(key, initialValue, clean = (value) => value) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key)
      return saved ? clean(JSON.parse(saved)) : initialValue
    } catch {
      return initialValue
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Storage is full or blocked. The app keeps working, it just won't remember.
    }
  }, [key, value])

  return [value, setValue]
}
