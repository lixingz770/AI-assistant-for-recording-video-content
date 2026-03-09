import { useState } from 'react'
import { RecordControl } from './components/RecordControl'
import { TranscriptPanel } from './components/TranscriptPanel'
import { SummaryPanel } from './components/SummaryPanel'
import { Settings } from './components/Settings'
import { History } from './components/History'
import { useTranscriptStore } from './store/transcript'

export default function App() {
  const [tab, setTab] = useState<'main' | 'settings' | 'history'>('main')
  const { isCapturing } = useTranscriptStore()

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <header style={{ padding: '12px 20px', borderBottom: '1px solid #e4e4e7', background: '#fff', display: 'flex', alignItems: 'center', gap: 16 }}>
        <h1 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: '#18181b' }}>AI 课代表</h1>
        <nav style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            onClick={() => setTab('main')}
            style={{
              padding: '6px 12px',
              background: tab === 'main' ? '#3b82f6' : 'transparent',
              border: 'none',
              borderRadius: 6,
              color: tab === 'main' ? '#fff' : '#52525b',
              cursor: 'pointer',
            }}
          >
            录制
          </button>
          <button
            type="button"
            onClick={() => setTab('history')}
            style={{
              padding: '6px 12px',
              background: tab === 'history' ? '#3b82f6' : 'transparent',
              border: 'none',
              borderRadius: 6,
              color: tab === 'history' ? '#fff' : '#52525b',
              cursor: 'pointer',
            }}
          >
            历史
          </button>
          <button
            type="button"
            onClick={() => setTab('settings')}
            style={{
              padding: '6px 12px',
              background: tab === 'settings' ? '#3b82f6' : 'transparent',
              border: 'none',
              borderRadius: 6,
              color: tab === 'settings' ? '#fff' : '#52525b',
              cursor: 'pointer',
            }}
          >
            设置
          </button>
        </nav>
        {isCapturing && (
          <span style={{ marginLeft: 'auto', fontSize: 12, color: '#16a34a' }}>● 正在采集</span>
        )}
      </header>

      <main style={{ flex: 1, overflow: 'auto', background: '#fafafa' }}>
        {tab === 'main' && (
          <>
            <RecordControl />
            <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
              <TranscriptPanel />
              <SummaryPanel />
            </div>
          </>
        )}
        {tab === 'settings' && <Settings />}
        {tab === 'history' && <History />}
      </main>
    </div>
  )
}
