import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getChats, sendMessage, markRead, getStoreById } from '../../lib/storage';
import type { ChatThread } from '../../types';

function timeLabel(iso: string) {
  try {
    return new Date(iso).toLocaleTimeString('uz', { hour: '2-digit', minute: '2-digit' });
  } catch { return ''; }
}

export default function Chat() {
  const { user } = useAuth();
  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [active, setActive] = useState<ChatThread | null>(null);
  const [input, setInput] = useState('');
  const [phone, setPhone] = useState('');
  const messagesRef = useRef<HTMLDivElement>(null);

  function refresh() {
    if (!user?.storeId) return;
    const chats = getChats(user.storeId);
    setThreads(chats);
    if (active) {
      const updated = chats.find(c => c.id === active.id);
      if (updated) setActive(updated);
    }
  }

  useEffect(() => {
    if (!user?.storeId) return;
    refresh();
    const store = getStoreById(user.storeId);
    setPhone(store?.phone ?? '');
  }, [user?.storeId]);

  useEffect(() => {
    if (messagesRef.current) {
      messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
    }
  }, [active?.messages]);

  function handleSelect(thread: ChatThread) {
    markRead(thread.id);
    setActive({ ...thread, unread: 0 });
    setInput('');
    refresh();
  }

  function handleSend() {
    if (!active || !input.trim()) return;
    sendMessage(active.id, input.trim());
    setInput('');
    refresh();
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  }

  const totalUnread = threads.reduce((s, c) => s + c.unread, 0);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Chat</h1>
          <p className="page-subtitle">
            {threads.length} ta suhbat
            {totalUnread > 0 && <span style={{ marginLeft: 8, background: 'var(--danger)', color: '#fff', borderRadius: 10, padding: '1px 8px', fontSize: 12, fontWeight: 600 }}>{totalUnread} yangi</span>}
          </p>
        </div>
        {phone && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--success-light)', border: '1px solid #6EE7B7', borderRadius: 'var(--r-md)', padding: '8px 14px' }}>
            <span style={{ fontSize: 16 }}>📞</span>
            <div>
              <div style={{ fontSize: 11, color: 'var(--success)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>Do'kon raqami</div>
              <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)' }}>{phone}</div>
            </div>
          </div>
        )}
      </div>

      <div className="chat-layout">
        {/* Thread list */}
        <div className="chat-threads">
          <div className="chat-threads-header">
            💬 Suhbatlar
          </div>
          {threads.length === 0 ? (
            <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-3)', fontSize: 13 }}>
              Hali xabarlar yo'q
            </div>
          ) : threads.map(thread => (
            <div key={thread.id} className={`chat-thread${active?.id === thread.id ? ' active' : ''}`}
              onClick={() => handleSelect(thread)}>
              <div className="chat-thread-row">
                <span className="chat-thread-name">{thread.customerName}</span>
                {thread.unread > 0 && <span className="chat-unread">{thread.unread}</span>}
              </div>
              <div className="chat-thread-last">{thread.lastMessage}</div>
              <div style={{ fontSize: 11, color: 'var(--text-4)', marginTop: 3 }}>
                {timeLabel(thread.updatedAt)}
              </div>
            </div>
          ))}
        </div>

        {/* Main chat area */}
        {active ? (
          <div className="chat-main">
            <div className="chat-header">
              <div>
                <div className="chat-customer-name">{active.customerName}</div>
                <div style={{ fontSize: 12, color: 'var(--text-3)' }}>{active.messages.length} ta xabar</div>
              </div>
            </div>

            <div className="chat-messages" ref={messagesRef}>
              {active.messages.map(msg => (
                <div key={msg.id}>
                  <div className={`chat-msg ${msg.fromCustomer ? 'chat-msg-customer' : 'chat-msg-store'}`}>
                    {msg.text}
                  </div>
                  <div className="chat-msg-time" style={{ textAlign: msg.fromCustomer ? 'left' : 'right', color: 'var(--text-4)' }}>
                    {timeLabel(msg.createdAt)}
                  </div>
                </div>
              ))}
            </div>

            <div className="chat-input-area">
              <textarea
                className="chat-input"
                placeholder="Xabar yozing..."
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                rows={1}
                style={{ height: 38, overflowY: 'hidden' }}
              />
              <button className="chat-send" onClick={handleSend} disabled={!input.trim()}>
                ➤
              </button>
            </div>
          </div>
        ) : (
          <div className="chat-empty">
            <div style={{ fontSize: 48 }}>💬</div>
            <div style={{ fontSize: 15, fontWeight: 500 }}>Suhbat tanlang</div>
            <div style={{ fontSize: 13 }}>Chap tomondan mijoz suhbatini tanlang</div>
          </div>
        )}
      </div>
    </div>
  );
}
