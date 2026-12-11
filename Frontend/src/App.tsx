import { MotionConfig } from 'motion/react'
import { RouterProvider } from 'react-router'

import { router } from './rutas'

// Las rutas viven en rutas.tsx; MotionConfig respeta "reducir movimiento" del sistema.
export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <RouterProvider router={router} />
    </MotionConfig>
  )
}
