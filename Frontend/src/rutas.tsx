import { createBrowserRouter, Navigate } from 'react-router'

import { Protegida, SoloInvitado, SoloRol } from './components/Guardias'
import { AppLayout } from './layouts/AppLayout'
import { Auditoria } from './pages/admin/Auditoria'
import { Usuarios } from './pages/admin/Usuarios'
import { Dispensar } from './pages/farmacia/Dispensar'
import { Inicio } from './pages/Inicio'
import { Login } from './pages/Login'
import { Paciente } from './pages/medico/Paciente'
import { Pacientes } from './pages/medico/Pacientes'
import { Historial } from './pages/paciente/Historial'
import { Recetas } from './pages/paciente/Recetas'

export const router = createBrowserRouter([
  {
    element: <SoloInvitado />,
    children: [{ path: '/login', element: <Login /> }],
  },
  {
    element: <Protegida />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <Inicio /> },
          {
            element: <SoloRol roles={['medico']} />,
            children: [
              { path: 'pacientes', element: <Pacientes /> },
              { path: 'pacientes/:id', element: <Paciente /> },
            ],
          },
          {
            element: <SoloRol roles={['paciente']} />,
            children: [
              { path: 'historial', element: <Historial /> },
              { path: 'recetas', element: <Recetas /> },
            ],
          },
          {
            element: <SoloRol roles={['farmacia']} />,
            children: [{ path: 'dispensar', element: <Dispensar /> }],
          },
          {
            element: <SoloRol roles={['admin']} />,
            children: [
              { path: 'usuarios', element: <Usuarios /> },
              { path: 'auditoria', element: <Auditoria /> },
            ],
          },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
])
