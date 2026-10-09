// Piezas del layout que dependen de las features (menú, barra superior, EduBot): las aporta app/
// para que MainLayout (shared) no importe features. Ver app/layout/shell.jsx.
import { createContext, useContext } from 'react'

const Nada = () => null

export const ShellContext = createContext({ Sidebar: Nada, Navbar: Nada, Extras: Nada })

export const useShell = () => useContext(ShellContext)
