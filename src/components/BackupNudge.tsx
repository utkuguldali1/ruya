// Ana ekrandaki küçük yedek hatırlatması: rüya varsa ve 7 gündür yedek alınmadıysa görünür.
import { useState } from 'react'
import { lastBackupAt, lastBackupText, needsBackup, saveBackup } from '../lib/saveBackup'

export default function BackupNudge({ dreamCount }: { dreamCount: number }) {
  const [last, setLast] = useState(lastBackupAt)
  if (!needsBackup(dreamCount, last)) return null

  const save = async () => {
    await saveBackup()
    setLast(lastBackupAt())
  }

  return (
    <div className="backup-nudge" role="status">
      <span>{lastBackupText(last)} Rüyaların güvende olsun.</span>
      <button className="pill-btn small-pill" onClick={save}>Yedek al</button>
    </div>
  )
}
