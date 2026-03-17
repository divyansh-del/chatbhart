
import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import ChatArea from './components/ChatArea';
import SettingsModal from './components/SettingsModal';
import { ViewMode, Message, ChatSession, ModelMode } from './types';
import { streamChat, generateTitle } from './core/chatEngine';
import { SettingsProvider, useSettings } from './services/SettingsContext';
import { auth } from './services/firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { getUserSessionsFromFirestore, saveSessionToFirestore, deleteSessionFromFirestore } from './services/firebaseService';
import FirebaseAuthScreen from './components/FirebaseAuthScreen';

function InnerApp() {
  const { settings } = useSettings();
  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.Chat);
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth >= 768); 
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isThinking, setIsThinking] = useState(false);
  const [modelMode, setModelMode] = useState<ModelMode>('Flash');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAuthChecking, setIsAuthChecking] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setIsAuthenticated(true);
        const sessions = await getUserSessionsFromFirestore();
        setChatSessions(sessions);
      } else {
        setIsAuthenticated(false);
        const saved = localStorage.getItem('ultra_sessions_v1');
        setChatSessions(saved ? JSON.parse(saved) : []);
      }
      setIsAuthChecking(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      localStorage.setItem('ultra_sessions_v1', JSON.stringify(chatSessions));
    }
  }, [chatSessions, isAuthenticated]);

  const handleSendMessage = async (content: string) => {
      if (!content.trim()) return;

      const userMsg: Message = { id: Date.now().toString(), role: 'user', content, timestamp: Date.now() };
      setMessages(prev => [...prev, userMsg]);
      setIsThinking(true);

      const aiMsgId = (Date.now() + 1).toString();
      setMessages(prev => [...prev, { id: aiMsgId, role: 'model', content: '', timestamp: Date.now() }]);

      try {
          let fullResponse = "";
          const stream = streamChat([...messages, userMsg], content, settings, modelMode);

          for await (const chunk of stream) {
              if (typeof chunk === 'string') {
                  fullResponse += chunk;
                  setMessages(prev => prev.map(m => m.id === aiMsgId ? { ...m, content: fullResponse } : m));
              } else if (typeof chunk === 'object' && 'metrics' in chunk) {
                  setMessages(prev => prev.map(m => m.id === aiMsgId ? { ...m, metrics: chunk.metrics } : m));
              }
          }

          if (!currentSessionId) {
              const newSession: ChatSession = {
                  id: Date.now().toString(),
                  title: generateTitle(content),
                  preview: fullResponse.substring(0, 50),
                  updatedAt: Date.now(),
                  messages: [...messages, userMsg, { id: aiMsgId, role: 'model' as const, content: fullResponse, timestamp: Date.now() }]
              };
              setChatSessions(prev => [newSession, ...prev]);
              setCurrentSessionId(newSession.id);
              if (isAuthenticated) {
                saveSessionToFirestore(newSession);
              }
          } else {
            // Update existing session
            setChatSessions(prev => prev.map(s => {
              if (s.id === currentSessionId) {
                const updated: ChatSession = {
                  ...s,
                  messages: [...messages, userMsg, { id: aiMsgId, role: 'model' as const, content: fullResponse, timestamp: Date.now() }],
                  updatedAt: Date.now()
                };
                if (isAuthenticated) saveSessionToFirestore(updated);
                return updated;
              }
              return s;
            }));
          }
      } catch (e) {
          console.error(e);
      } finally {
          setIsThinking(false);
      }
  };

  if (isAuthChecking) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-gray-950">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand-500"></div>
      </div>
    );
  }

  if (!isAuthenticated && viewMode !== ViewMode.Settings) {
    return <FirebaseAuthScreen onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-white dark:bg-gray-950 transition-colors">
      <Sidebar 
        currentView={viewMode} setView={setViewMode} isOpen={sidebarOpen} toggleOpen={() => setSidebarOpen(!sidebarOpen)}
        onNewChat={() => { setMessages([]); setCurrentSessionId(null); }}
        chatSessions={chatSessions} currentSessionId={currentSessionId}
        onLoadSession={(id) => { const s = chatSessions.find(x => x.id === id); if(s) { setMessages(s.messages); setCurrentSessionId(id); }}} 
        isDarkMode={true} 
        onDeleteSession={(id) => {
          setChatSessions(prev => prev.filter(s => s.id !== id));
          if (currentSessionId === id) { setMessages([]); setCurrentSessionId(null); }
          if (isAuthenticated) deleteSessionFromFirestore(id);
        }} 
        onGroupChat={()=>{}}
        onLogout={async () => {
          await signOut(auth);
          setIsAuthenticated(false);
          setMessages([]);
          setCurrentSessionId(null);
        }}
      />
      <main className="flex-1 relative overflow-hidden">
          {viewMode === ViewMode.Chat && (
            <ChatArea 
              messages={messages} isThinking={isThinking} onSendMessage={handleSendMessage}
              onClearChat={() => { setMessages([]); setCurrentSessionId(null); }}
              isDarkMode={true} settings={settings} currentModel={modelMode} onModelChange={setModelMode}
            />
          )}
          {viewMode === ViewMode.Settings && <SettingsModal onClose={() => setViewMode(ViewMode.Chat)} settings={settings} onUpdateSettings={()=>{}} isDarkMode={true} onClearAllData={()=>{}} />}
      </main>
    </div>
  );
}

export default function App() { return <SettingsProvider><InnerApp /></SettingsProvider>; }
