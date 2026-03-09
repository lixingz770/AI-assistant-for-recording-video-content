import { useState } from 'react'
import { useTranscriptStore } from '../store/transcript'

export function TranscriptPanel() {
  const { segments } = useTranscriptStore()
  const [exporting, setExporting] = useState(false)
  const fullText = segments.filter((s) => !s.isPartial).map((s) => s.text).join(' ')
  const partial = segments.find((s) => s.isPartial)?.text ?? ''

  const onExportTxt = async () => {
    if (!fullText) return
    setExporting(true)
    const name = `转写_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}`
    const { appApi } = await import('../lib/api')
    await appApi.exportFile(fullText, name, 'txt')
    setExporting(false)
  }

  return (
    <div
      style={{
        flex: 1,
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        borderRight: '1px solid #e4e4e7',
        background: '#fff',
      }}
    >
      <div style={{ padding: 12, borderBottom: '1px solid #e4e4e7', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontWeight: 600 }}>实时转写</span>
        <button
          type="button"
          onClick={onExportTxt}
          disabled={!fullText || exporting}
          style={{
            padding: '4px 12px',
            fontSize: 12,
            background: '#fff',
            color: '#18181b',
            border: '1px solid #d4d4d8',
            borderRadius: 6,
            cursor: fullText && !exporting ? 'pointer' : 'not-allowed',
          }}
        >
          {exporting ? '导出中…' : '导出 TXT'}
        </button>
      </div>
      <div
        style={{
          flex: 1,
          overflow: 'auto',
          padding: 16,
          fontSize: 14,
          lineHeight: 1.6,
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
        }}
      >
        {fullText}
        {partial && <span style={{ color: '#71717a' }}>{partial}</span>}
        {!fullText && !partial && (
          <span style={{ color: '#71717a' }}>开始采集后将在此显示转写内容…</span>
        )}
      </div>
    </div>
  )
}
