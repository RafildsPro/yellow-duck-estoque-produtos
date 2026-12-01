import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './pages/Login'
import RedefinirSenha from './pages/RedefinirSenha'
import Dashboard from './pages/Dashboard'
import Products from './pages/Products'
import Vendas from './pages/Vendas'
import Gastos from './pages/Gastos'
import Cardapio from './pages/Cardapio'
import Vitrine from './pages/Vitrine'

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/redefinir-senha" element={<RedefinirSenha />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/produtos" element={<Products />} />
          <Route path="/vendas" element={<Vendas />} />
          <Route path="/gastos" element={<Gastos />} />
          <Route path="/cardapio" element={<Cardapio />} />
          <Route path="/vitrine" element={<Vitrine />} />
        </Route>
      </Route>
    </Routes>
  )
}

export default App
