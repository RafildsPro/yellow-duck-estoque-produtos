import { NavLink, Outlet } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const navItem =
  'flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors sm:gap-2 sm:px-4'

// Cada item do menu tem a sua pokebola (os arquivos ficam em public/pokemon/bolas).
const NAV = [
  { to: '/', label: 'Dashboard', ball: 'poke-ball', end: true },
  { to: '/produtos', label: 'Produtos', ball: 'great-ball' },
  { to: '/vendas', label: 'Vendas', ball: 'ultra-ball' },
  // no celular o nome encurta ("Gastos") para o menu não ocupar tantas linhas
  { to: '/gastos', label: 'Gastos/Investimento', short: 'Gastos', ball: 'luxury-ball' },
  { to: '/cardapio', label: 'Cardápio', ball: 'premier-ball' },
  { to: '/vitrine', label: 'Vitrine', ball: 'master-ball' },
]

export default function Layout() {
  const { signOut, session } = useAuth()

  return (
    <div className="min-h-screen bg-navy-950">
      <header className="border-b border-navy-700 bg-navy-900">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold tracking-tight text-gold-500">
              Yellow Duck <span className="text-gray-300">TCG</span>
            </span>
            <span className="hidden text-xs text-gray-500 sm:inline">Controle de Estoque</span>
          </div>

          <nav className="flex flex-wrap items-center gap-1">
            {NAV.map(({ to, label, short, ball, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `${navItem} ${isActive ? 'nav-ativo bg-gold-500/10 text-gold-500' : 'text-gray-300 hover:bg-navy-700'}`
                }
              >
                <img
                  src={`/pokemon/bolas/${ball}.png`}
                  alt=""
                  aria-hidden="true"
                  draggable="false"
                  className="nav-ball"
                />
                {short ? (
                  <>
                    <span className="sm:hidden">{short}</span>
                    <span className="hidden sm:inline">{label}</span>
                  </>
                ) : (
                  label
                )}
              </NavLink>
            ))}
          </nav>

          {session && (
            <div className="flex items-center gap-3">
              <span className="hidden text-xs text-gray-500 md:inline">{session.user?.email}</span>
              <button
                onClick={signOut}
                className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm text-gray-300 hover:bg-navy-700 hover:text-gold-500"
              >
                <LogOut size={16} />
                Sair
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}
