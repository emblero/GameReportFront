import { useState, useEffect } from 'react'
import { api } from '../api'
import { store } from '../store'
import type { Player } from '../types'

export default function Players() {
  const [name, setName] = useState('')
  const [manualId, setManualId] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [list, setList] = useState<Player[]>([])

  useEffect(() => {
    setList(store.getPlayers())
  }, [])

  const handleCreate = async () => {
    if (!name.trim()) {
      setMessage({ type: 'error', text: 'Введите имя' })
      return
    }
    setLoading(true)
    setMessage(null)
    try {
      const created = await api.player.create({ name: name.trim() })
      if (created?.id != null) {
        store.addPlayer(created)
        setList(store.getPlayers())
        setName('')
        setMessage({ type: 'success', text: `Игрок создан: ${created.name} (ID ${created.id})` })
      } else {
        setMessage({
          type: 'success',
          text: 'Запрос отправлен. Если бекенд не вернул ID — добавьте игрока вручную (ID с бекенда).',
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
    if (!name.trim() || Number.isNaN(id) || id < 1) {
      setMessage({ type: 'error', text: 'Введите имя и корректный ID' })
      return
    }
    store.addPlayer({ id, name: name.trim() })
    setList(store.getPlayers())
    setName('')
    setManualId('')
    setMessage({ type: 'success', text: 'Игрок добавлен в список' })
  }

  return (
    <>
      <h1 className="page-title">Игроки</h1>
      <div className="card">
        <h2>Создать игрока</h2>
        <div className="form-row">
          <div className="form-group">
            <label>Имя</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Имя игрока"
            />
          </div>
          <button className="btn btn-primary" onClick={handleCreate} disabled={loading}>
            {loading ? '…' : 'Создать (API)'}
          </button>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>ID (для ручного добавления)</label>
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
        <h2>Список игроков (локальный)</h2>
        <p style={{ margin: '0 0 12px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          Используется при создании партии. Добавляйте сюда игроков после создания через API или вручную по ID.
        </p>
        <ul className="list">
          {list.length === 0 && <li style={{ border: 'none', background: 'none' }}>Нет записей</li>}
          {list.map((p) => (
            <li key={p.id}>
              <span>#{p.id}</span>
              {p.name}
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
