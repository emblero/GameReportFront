import { useState } from 'react'
import { api } from '../api'
import type { Game } from '../types'

export default function GetGame() {
  const [id, setId] = useState('')
  const [game, setGame] = useState<Game | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleLoad = async () => {
    const num = parseInt(id, 10)
    if (!id.trim() || Number.isNaN(num)) {
      setError('Введите числовой ID')
      return
    }
    setLoading(true)
    setError(null)
    setGame(null)
    try {
      const data = await api.game.get(num)
      setGame(data)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ошибка')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <h1 className="page-title">Партия по ID</h1>
      <div className="card">
        <h2>Получить партию</h2>
        <div className="form-row">
          <div className="form-group">
            <label>ID партии</label>
            <input
              type="number"
              value={id}
              onChange={(e) => setId(e.target.value)}
              placeholder="1"
            />
          </div>
          <button className="btn btn-primary" onClick={handleLoad} disabled={loading}>
            {loading ? '…' : 'Загрузить'}
          </button>
        </div>
        {error && <div className="msg error">{error}</div>}
        {game && (
          <div className="game-view" style={{ marginTop: 16 }}>
            <div className="meta">
              Партия #{game.id} · Начало: {new Date(game.startTime).toLocaleString('ru')} · Игра ID {game.game.id}
            </div>
            {game.playerResults?.length > 0 && (
              <>
                <div className="results-title">Результаты</div>
                {game.playerResults.map((pr) => (
                  <div key={pr.id} className="game-result-row">
                    <span>Игрок #{pr.playerId}</span>
                    <span>Место: {pr.place}</span>
                    <span>Очки: {pr.score}</span>
                  </div>
                ))}
              </>
            )}
            {(!game.playerResults || game.playerResults.length === 0) && (
              <div style={{ color: 'var(--text-muted)' }}>Нет результатов</div>
            )}
          </div>
        )}
      </div>
    </>
  )
}
