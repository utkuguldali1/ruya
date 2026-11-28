import { displayTitle, type Dream } from '../lib/db'
import { go } from '../lib/router'

export default function DreamCard({ dream }: { dream: Dream }) {
  const preview = dream.title ? dream.text : dream.text.split('\n').slice(1).join(' ')
  return (
    <button className="dream-card" onClick={() => go(`ruya/${dream.id}`)}>
      <div className="dream-card-head">
        <span className="dream-card-title">{displayTitle(dream)}</span>
        {dream.lucid && <span className="badge">lucid</span>}
      </div>
      {preview && <p className="dream-card-text">{preview}</p>}
      {dream.tags.length > 0 && (
        <div className="tags">
          {dream.tags.map((t) => (
            <span key={t} className="tag">{t}</span>
          ))}
        </div>
      )}
    </button>
  )
}
