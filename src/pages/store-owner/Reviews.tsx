import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getReviews, replyToReview } from '../../lib/storage';
import type { Review } from '../../types';

function Stars({ n }: { n: number }) {
  return <span className="review-stars">{'★'.repeat(n)}{'☆'.repeat(5 - n)}</span>;
}

export default function Reviews() {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [filter, setFilter] = useState<'all' | 'unreplied' | 'replied'>('all');
  const [starFilter, setStarFilter] = useState<number | null>(null);
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  function refresh() {
    if (!user?.storeId) return;
    setReviews(getReviews(user.storeId));
  }

  useEffect(() => { refresh(); }, [user?.storeId]);

  function handleReply(id: string) {
    if (!replyText.trim()) return;
    replyToReview(id, replyText.trim());
    refresh();
    setReplyingId(null);
    setReplyText('');
  }

  const filtered = reviews.filter(r => {
    const matchFilter = filter === 'all' ? true : filter === 'replied' ? !!r.reply : !r.reply;
    const matchStar = starFilter === null ? true : r.rating === starFilter;
    return matchFilter && matchStar;
  });

  const avgRating = reviews.length > 0 ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : '—';

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Sharhlar</h1>
          <p className="page-subtitle">{reviews.length} ta sharh · ⭐ {avgRating} o'rtacha reyting</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 16, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
        <div className="tabs" style={{ margin: 0 }}>
          {([['all', 'Barchasi'], ['unreplied', 'Javobsiz'], ['replied', 'Javob berilgan']] as const).map(([k, l]) => (
            <button key={k} className={`tab${filter === k ? ' active' : ''}`} onClick={() => setFilter(k)}>{l}</button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <span style={{ fontSize: 12.5, color: 'var(--text-3)' }}>Yulduz:</span>
          {[5, 4, 3, 2, 1].map(n => (
            <button key={n} type="button"
              onClick={() => setStarFilter(starFilter === n ? null : n)}
              style={{
                padding: '4px 10px', borderRadius: 20, fontSize: 12, border: '1.5px solid',
                background: starFilter === n ? '#FEF3C7' : 'var(--card)',
                borderColor: starFilter === n ? '#F59E0B' : 'var(--border)',
                color: starFilter === n ? '#92400E' : 'var(--text-3)',
                cursor: 'pointer', transition: 'all 0.13s',
              }}>
              {'★'.repeat(n)}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">⭐</div>
          <div className="empty-title">Sharhlar yo'q</div>
          <p className="empty-sub">Mijozlar hali sharh qoldirmagan</p>
        </div>
      ) : filtered.map(r => (
        <div key={r.id} className="review-card">
          <div className="review-header">
            <div className="review-author">
              <div className="review-avatar">{r.avatar}</div>
              <div>
                <div className="review-name">
                  {r.author}
                  {r.verified && <span style={{ marginLeft: 6, fontSize: 11, color: 'var(--success)', background: 'var(--success-light)', padding: '1px 6px', borderRadius: 10, fontWeight: 600 }}>✓ Tasdiqlangan</span>}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Stars n={r.rating} />
                  <span className="review-date">{r.date}</span>
                </div>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 2 }}>{r.productName}</div>
              <span className={`badge ${r.reply ? 'badge-success' : 'badge-warning'}`}>
                {r.reply ? '✓ Javob berilgan' : '⏳ Javob kutilmoqda'}
              </span>
            </div>
          </div>

          <p className="review-text">{r.text}</p>

          {r.reply && replyingId !== r.id && (
            <div className="review-reply">
              <div className="review-reply-label">Do'kon javobi</div>
              {r.reply}
            </div>
          )}

          {replyingId === r.id ? (
            <div style={{ marginTop: 12 }}>
              <textarea
                className="form-textarea"
                placeholder="Javobingizni yozing..."
                value={replyText}
                onChange={e => setReplyText(e.target.value)}
                style={{ minHeight: 80 }}
                autoFocus
              />
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <button className="btn btn-ghost btn-sm" onClick={() => { setReplyingId(null); setReplyText(''); }}>Bekor qilish</button>
                <button className="btn btn-primary btn-sm" onClick={() => handleReply(r.id)} disabled={!replyText.trim()}>Yuborish</button>
              </div>
            </div>
          ) : (
            <div style={{ marginTop: 10, display: 'flex', gap: 8 }}>
              <button className="btn btn-secondary btn-sm"
                onClick={() => { setReplyingId(r.id); setReplyText(r.reply ?? ''); }}>
                {r.reply ? '✏️ Javobni tahrirlash' : '💬 Javob berish'}
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
