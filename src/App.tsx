import { useState } from 'react'
import ChatInterface from './components/ChatInterface'
import ModelSelector from './components/ModelSelector'
import FilesView from './components/FilesView'

export type SupportedModel = 'gpt-5.1' | 'gpt-5-mini' | 'gpt-5.1-nano' 
export type ViewMode = 'chat' | 'files'

function App() {
  const [selectedModel, setSelectedModel] = useState<SupportedModel>('gpt-5.1')
  const [viewMode, setViewMode] = useState<ViewMode>('chat')

  return ( 
    <div className="flex flex-col h-screen max-w-[1400px] mx-auto bg-slate-950">
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm">
        <div className="flex items-center justify-between p-4 px-6">
          <div className="flex items-center gap-6">
            <h1 className="text-slate-200 font-semibold text-lg">Analyst</h1>
            
            {/* Segmented Control */}
            <div className="flex bg-slate-800/50 rounded-lg p-1 gap-1">
              <button
                onClick={() => setViewMode('chat')}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                  viewMode === 'chat'
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
                }`}
              >
                Chat
              </button>
              <button
                onClick={() => setViewMode('files')}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                  viewMode === 'files'
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
                }`}
              >
                Files
              </button>
            </div>
          </div>

          {/* Model Selector - only show in chat mode */}
          {viewMode === 'chat' && (
            <ModelSelector 
              selectedModel={selectedModel} 
              onModelChange={setSelectedModel}
            />
          )}
        </div>
      </header>
      
      <main className="flex-1 flex flex-col overflow-hidden">
        {viewMode === 'chat' ? (
          <ChatInterface model={selectedModel} />
        ) : (
          <FilesView />
        )}
      </main>
    </div>
  )
}

export default App

