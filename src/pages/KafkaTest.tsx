import { useState } from 'react'
import { api } from '../api'

export default function KafkaTest() {
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const handleSend = async () => {
    setLoading(true)
    setMsg(null)
    try {
      await api.kafkaTest.send(message || 'test')
      setMsg({ type: 'success', text: 'Сообщение отправлено' })
      setMessage('')
    } catch (e) {
      setMsg({ type: 'error', text: e instanceof Error ? e.message : 'Ошибка' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <h1 className="page-title">Kafka (тест)</h1>
      <div className="card">
        <h2>Отправить тестовое сообщение</h2>
        <div className="form-row">
          <div className="form-group" style={{ flex: 1, minWidth: 200 }}>
            <label>Текст</label>
            <input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Текст сообщения"
            />
          </div>
          <button className="btn btn-primary" onClick={handleSend} disabled={loading}>
            {loading ? '…' : 'Отправить'}
          </button>
        </div>
        {msg && <div className={`msg ${msg.type}`}>{msg.text}</div>}
      </div>
    </>
  )
}
