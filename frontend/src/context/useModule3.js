import { useContext } from 'react'
import { Module3Context } from './module3Context'

export function useModule3() {
  const context = useContext(Module3Context)
  if (!context) {
    throw new Error('useModule3 must be used within a Module3Provider')
  }
  return context
}
