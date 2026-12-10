import type { ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'

import { Inicio } from './pages/Inicio'
import { Login } from './pages/Login'
import { useContext } from './sesion'

// Sin sesión solo se puede ver /login; con sesión, /login lleva al inicio.
function Protegida({ children }: { children: ReactNode }) {
  const { usuario } = useContext()
  return usuario ? children : <Navigate to="/login" replace />
}

function SoloInvitado({ children }: { children: ReactNode }) {
  const { usuario } = useContext()
  return usuario ? <Navigate to="/" replace /> : children
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            <SoloInvitado>
              <Login />
            </SoloInvitado>
          }
        />
        <Route
          path="/"
          element={
            <Protegida>
              <Inicio />
            </Protegida>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
