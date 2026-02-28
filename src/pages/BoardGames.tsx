import { useState, useEffect } from 'react'
import { api } from '../api'
import { store } from '../store'
import type { BoardGame, Complexity } from '../types'

const COMPLEXITIES: Complexity[] = ['EASY', 'MEDIUM', 'HARD', 'VERY_HARD', 'HARDCORE']

export default function BoardGames() {
  const [gameName, setGameName] = useState('')
  const [minPlayers, setMinPlayers] = useState(2)
  const [maxPlayers, setMaxPlayers] = useState(4)
  const [averageDuration, setAverageDuration] = useState(60)
  const [complexity, setComplexity] = useState<Complexity>('EASY')
  const [manualId, setManualId] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [list, setList] = useState<BoardGame[]>([])

  useEffect(() => {
    setList(store.getBoardGames())
  }, [])

  const handleCreate = async () => {
    if (!gameName.trim()) {
      setMessage({ type: 'error', text: 'Введите название игры' })
      return
    }
    if (minPlayers > maxPlayers) {
      setMessage({ type: 'error', text: 'Мин. игроков не может быть больше макс.' })
      return
    }
    setLoading(true)
    setMessage(null)
    try {
      const created = await api.games.create({
        gameName: gameName.trim(),
        minPlayers,
        maxPlayers,
        averageDuration,
        complexity,
      })
      if (created?.id != null) {
        store.addBoardGame(created)
        setList(store.getBoardGames())
        setMessage({ type: 'success', text: `Игра создана: ${created.gameName} (ID ${created.id})` })
      } else {
        setMessage({
          type: 'success',
          text: 'Запрос отправлен. Добавьте игру в список вручную по ID, если бекенд не вернул объект.',
        })
      }
    } catch (e) {
      setMessage({ type: 'error', text: e instanceof Error ? e.message : 'Ошибка' })
    } finally {
      setLoading(false)
    }
  }

  const handleAddManual = () => {
    const id = parseInt(manualId, 10)
    if (!gameName.trim() || Number.isNaN(id) || id < 1) {
      setMessage({ type: 'error', text: 'Введите название и корректный ID' })
      return
    }
    store.addBoardGame({
      id,
      gameName: gameName.trim(),
      minPlayers,
      maxPlayers,
      averageDuration,
      complexity,
    })
    setList(store.getBoardGames())
    setMessage({ type: 'success', text: 'Игра добавлена в список' })
  }

  return (
    <>
      <h1 className="page-title">Настольные игры</h1>
      <div className="card">
        <h2>Создать игру</h2>
        <div className="form-row">
          <div className="form-group" style={{ minWidth: 200 }}>
            <label>Название</label>
            <input
              value={gameName}
              onChange={(e) => setGameName(e.target.value)}
              placeholder="Название игры"
            />
          </div>
          <div className="form-group">
            <label>Мин. игроков</label>
            <input
              type="number"
              min={1}
              value={minPlayers}
              onChange={(e) => setMinPlayers(parseInt(e.target.value, 10) || 1)}
            />
          </div>
          <div className="form-group">
            <label>Макс. игроков</label>
            <input
              type="number"
              min={1}
              value={maxPlayers}
              onChange={(e) => setMaxPlayers(parseInt(e.target.value, 10) || 1)}
            />
          </div>
          <div className="form-group">
            <label>Длительность (мин)</label>
            <input
              type="number"
              min={1}
              value={averageDuration}
              onChange={(e) => setAverageDuration(parseInt(e.target.value, 10) || 1)}
            />
          </div>
          <div className="form-group">
            <label>Сложность</label>
            <select
              value={complexity}
              onChange={(e) => setComplexity(e.target.value as Complexity)}
            >
              {COMPLEXITIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <button className="btn btn-primary" onClick={handleCreate} disabled={loading}>
            {loading ? '…' : 'Создать (API)'}
          </button>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>ID (для ручного добавления в список)</label>
            <input
              type="number"
              value={manualId}
              onChange={(e) => setManualId(e.target.value)}
              placeholder="1"
            />
          </div>
          <button className="btn btn-secondary" onClick={handleAddManual}>
            Добавить в список по ID
          </button>
        </div>
        {message && (
          <div className={`msg ${message.type}`}>{message.text}</div>
        )}
      </div>
      <div className="card">
        <h2>Список игр (локальный)</h2>
        <ul className="list">
          {list.length === 0 && <li style={{ border: 'none', background: 'none' }}>Нет записей</li>}
          {list.map((g) => (
            <li key={g.id}>
              <span>#{g.id}</span>
              {g.gameName} — {g.minPlayers}–{g.maxPlayers} игр., {g.averageDuration} мин,{' '}
              <span className="complexity">{g.complexity}</span>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
