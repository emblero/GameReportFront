import { Routes, Route, NavLink } from 'react-router-dom'
import Players from './pages/Players'
import BoardGames from './pages/BoardGames'
import NewGame from './pages/NewGame'
import GetGame from './pages/GetGame'
import KafkaTest from './pages/KafkaTest'

function App() {
  return (
    <div className="app">
      <nav className="nav">
        <NavLink to="/" end className={({ isActive }) => isActive ? 'active' : ''}>Главная</NavLink>
        <NavLink to="/players" className={({ isActive }) => isActive ? 'active' : ''}>Игроки</NavLink>
        <NavLink to="/games" className={({ isActive }) => isActive ? 'active' : ''}>Настольные игры</NavLink>
        <NavLink to="/new-game" className={({ isActive }) => isActive ? 'active' : ''}>Новая партия</NavLink>
        <NavLink to="/get-game" className={({ isActive }) => isActive ? 'active' : ''}>Партия по ID</NavLink>
        <NavLink to="/kafka" className={({ isActive }) => isActive ? 'active' : ''}>Kafka</NavLink>
      </nav>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/players" element={<Players />} />
        <Route path="/games" element={<BoardGames />} />
        <Route path="/new-game" element={<NewGame />} />
        <Route path="/get-game" element={<GetGame />} />
        <Route path="/kafka" element={<KafkaTest />} />
      </Routes>
    </div>
  )
}

function Home() {
  return (
    <>
      <h1 className="page-title">GameReport</h1>
      <div className="card">
        <p style={{ margin: 0, color: 'var(--text-muted)' }}>
          Учёт партий настольных игр. Создайте игроков и игры, затем добавляйте партии с результатами.
          Бекенд: <code style={{ background: 'var(--bg-input)', padding: '2px 6px', borderRadius: 4 }}>http://localhost:8080</code>
        </p>
      </div>
    </>
  )
}

export default App
