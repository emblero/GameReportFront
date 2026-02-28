import { useState, useEffect } from 'react'
import { api } from '../api'
import { store } from '../store'
import type { BoardGame, Player, ResultItem } from '../types'

export default function NewGame() {
  const [boardGames, setBoardGames] = useState<BoardGame[]>([])
  const [players, setPlayers] = useState<Player[]>([])
  const [selectedGameId, setSelectedGameId] = useState<number | ''>('')
  const [results, setResults] = useState<ResultItem[]>([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [createdGame, setCreatedGame] = useState<Awaited<ReturnType<typeof api.game.createWithResults>> | null>(null)

  useEffect(() => {
    setBoardGames(store.getBoardGames())
    setPlayers(store.getPlayers())
  }, [])

  const addResult = () => {
    setResults((r) => [...r, { playerId: 0, place: r.length + 1, score: 0 }])
  }

  const updateResult = (index: number, field: keyof ResultItem, value: number) => {
    setResults((r) => {
      const next = [...r]
      next[index] = { ...next[index], [field]: value }
      return next
    })
  }

  const removeResult = (index: number) => {
    setResults((r) => r.filter((_, i) => i !== index))
  }

  const handleSubmit = async () => {
    const gameId = typeof selectedGameId === 'number' ? selectedGameId : parseInt(String(selectedGameId), 10)
    if (!gameId || !Number.isInteger(gameId)) {
      setMessage({ type: 'error', text: 'Выберите игру' })
      return
    }
    if (results.length === 0) {
      setMessage({ type: 'error', text: 'Добавьте хотя бы один результат' })
      return
    }
    const valid = results.every((r) => r.playerId > 0)
    if (!valid) {
      setMessage({ type: 'error', text: 'У всех результатов должен быть выбран игрок' })
      return
    }
    setLoading(true)
    setMessage(null)
    setCreatedGame(null)
    try {
      const game = await api.game.createWithResults({
        boardGameId: gameId,
        results: results.map((r) => ({ playerId: r.playerId, place: r.place, score: r.score })),
      })
      setCreatedGame(game)
      setMessage({ type: 'success', text: `Партия #${game.id} создана` })
    } catch (e) {
      setMessage({ type: 'error', text: e instanceof Error ? e.message : 'Ошибка' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <h1 className="page-title">Новая партия</h1>
      <div className="card">
        <h2>Партия с результатами</h2>
        <div className="form-row">
          <div className="form-group" style={{ minWidth: 220 }}>
            <label>Настольная игра</label>
            <select
              value={selectedGameId}
              onChange={(e) => setSelectedGameId(e.target.value === '' ? '' : Number(e.target.value))}
            >
              <option value="">— выбрать —</option>
              {boardGames.map((g) => (
                <option key={g.id} value={g.id}>{g.gameName} (#{g.id})</option>
              ))}
            </select>
          </div>
        </div>
        <div style={{ marginBottom: 12 }}>
          <strong>Результаты</strong>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ marginLeft: 12 }}
            onClick={addResult}
          >
            + Игрок
          </button>
        </div>
        {results.map((r, i) => (
          <div key={i} className="form-row" style={{ alignItems: 'center', marginBottom: 8 }}>
            <div className="form-group">
              <label>Игрок</label>
              <select
                value={r.playerId || ''}
                onChange={(e) => updateResult(i, 'playerId', Number(e.target.value))}
              >
                <option value="">— выбрать —</option>
                {players.map((p) => (
                  <option key={p.id} value={p.id}>{p.name} (#{p.id})</option>
                ))}
              </select>
            </div>
            <div className="form-group" style={{ minWidth: 80 }}>
              <label>Место</label>
              <input
                type="number"
                min={1}
                value={r.place}
                onChange={(e) => updateResult(i, 'place', parseInt(e.target.value, 10) || 1)}
              />
            </div>
            <div className="form-group" style={{ minWidth: 80 }}>
              <label>Очки</label>
              <input
                type="number"
                value={r.score}
                onChange={(e) => updateResult(i, 'score', parseInt(e.target.value, 10) || 0)}
              />
            </div>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => removeResult(i)}
              aria-label="Удалить"
            >
              ✕
            </button>
          </div>
        ))}
        <button
          className="btn btn-primary"
          onClick={handleSubmit}
          disabled={loading || results.length === 0}
        >
          {loading ? '…' : 'Создать партию'}
        </button>
        {message && (
          <div className={`msg ${message.type}`}>{message.text}</div>
        )}
        {createdGame && (
          <div className="game-view" style={{ marginTop: 20 }}>
            <div className="meta">
              Партия #{createdGame.id}, начало: {new Date(createdGame.startTime).toLocaleString('ru')},
              игра ID {createdGame.game.id}
            </div>
            {createdGame.playerResults?.length > 0 && (
              <>
                <div className="results-title">Результаты</div>
                {createdGame.playerResults.map((pr) => (
                  <div key={pr.id} className="game-result-row">
                    <span>Игрок #{pr.playerId}</span>
                    <span>Место: {pr.place}</span>
                    <span>Очки: {pr.score}</span>
                  </div>
                ))}
              </>
            )}
          </div>
        )}
      </div>
    </>
  )
}
