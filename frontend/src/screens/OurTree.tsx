import { useState } from 'react';
import { useApp } from '../context';
import Icon from '../components/Icon';
import Avatar from '../components/Avatar';
import TreeArt from '../components/TreeArt';
import { useTree } from '../hooks/useTree';
import {
  CARE_ACTIONS, TREE_STAGES, stageIndex,
  plantTree, renameTree, careForTree,
  type CareAction, type TreeCare,
} from '../tree';

// ── Screen ──────────────────────────────────────────────────────────────
export default function OurTree({ onBack }: { onBack: () => void }) {
  const { myProfile, partnerProfile, currentUser, toast } = useApp();
  const { tree, setTree, setCare, loading, load, points, stage, doneToday, today } = useTree();
  const [newName, setNewName] = useState('Our Caladium');
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [bump, setBump] = useState(0); // re-keys the tree so it pops when it grows

  const next = TREE_STAGES[stage + 1];
  const stageInfo = TREE_STAGES[stage];
  const pct = next ? Math.round(((points - stageInfo.min) / (next.min - stageInfo.min)) * 100) : 100;

  const bothFullyCaredToday = !!partnerProfile && doneToday.me.size === 3 && doneToday.partner.size === 3;
  const daysOld = tree ? Math.max(0, Math.floor((Date.now() - new Date(tree.plantedAt).getTime()) / 86400000)) : 0;

  const handlePlant = async () => {
    const name = newName.trim();
    if (!name) { toast('Give your caladium a name first.', '⚠️'); return; }
    setBusy(true);
    const { error } = await plantTree(name);
    // 23505: the partner planted it at the same moment — just show theirs.
    if (error && error.code !== '23505') toast('Something went wrong', '⚠️');
    else if (!error) toast('Caladium planted 🌱', '🌱');
    await load();
    setBusy(false);
  };

  const handleCare = async (action: CareAction) => {
    if (!tree || !myProfile || doneToday.me.has(action)) return;
    const before = stageIndex(points);
    const optimistic: TreeCare = { profileId: myProfile.id, action, date: today };
    setCare(c => [...c, optimistic]);
    setBump(b => b + 1);
    const { error } = await careForTree(tree.id, action);
    if (error && error.code !== '23505') {
      setCare(c => c.filter(x => x !== optimistic));
      toast('Something went wrong', '⚠️');
      return;
    }
    const after = stageIndex(points + 1);
    const meta = CARE_ACTIONS.find(a => a.key === action)!;
    if (after > before) toast(`Your caladium is now ${TREE_STAGES[after].name.toLowerCase()}! 🌿`, '🌿');
    else toast(`${meta.done} ${tree.name} ${meta.emoji}`, meta.emoji);
  };

  const saveName = async () => {
    const name = nameDraft.trim();
    setEditingName(false);
    if (!tree || !name || name === tree.name) return;
    setTree({ ...tree, name });
    const { error } = await renameTree(tree.id, name);
    if (error) { toast('Something went wrong', '⚠️'); load(); }
  };

  const Back = (
    <button onClick={onBack} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', color: 'var(--sakura-deep)', fontWeight: 600, cursor: 'pointer', padding: '0 0 16px', fontSize: 15 }}><Icon emoji="←" size={16} /> Back</button>
  );

  if (loading) {
    return <div style={{ paddingBottom: 32 }}>{Back}<p style={{ textAlign: 'center', color: 'var(--ink-2)', padding: 40 }}>Loading…</p></div>;
  }

  // ── No tree yet ──
  if (!tree) {
    return (
      <div style={{ paddingBottom: 32 }}>
        {Back}
        <div className="card" style={{ padding: '28px 20px', textAlign: 'center' }}>
          <TreeArt stage={0} />
          <p style={{ fontFamily: "'Playfair Display', serif", fontSize: 23, color: 'var(--ink)', margin: '12px 0 6px' }}>Grow a caladium together</p>
          <p style={{ fontSize: 14, color: 'var(--ink-2)', marginBottom: 18 }}>You both look after it every day — water it, give it sunshine, feed it. Watch its heart-shaped leaves fill out and turn pink and red.</p>
          <input className="input-field" value={newName} maxLength={40} onChange={e => setNewName(e.target.value)} placeholder="Name your caladium" style={{ marginBottom: 12, textAlign: 'center' }} />
          <button onClick={handlePlant} disabled={busy} className="btn-primary" style={{ width: '100%', padding: '13px', fontSize: 15 }}>{busy ? 'Planting…' : 'Plant the tuber 🌱'}</button>
        </div>
      </div>
    );
  }

  // ── Growing tree ──
  const partnerName = partnerProfile?.displayName;
  return (
    <div style={{ paddingBottom: 32 }}>
      {Back}

      <div style={{ textAlign: 'center', marginBottom: 14 }}>
        {editingName ? (
          <input
            autoFocus className="input-field" value={nameDraft} maxLength={40}
            onChange={e => setNameDraft(e.target.value)} onBlur={saveName}
            onKeyDown={e => { if (e.key === 'Enter') saveName(); if (e.key === 'Escape') setEditingName(false); }}
            style={{ textAlign: 'center', maxWidth: 240 }}
          />
        ) : (
          <button onClick={() => { setNameDraft(tree.name); setEditingName(true); }} aria-label="Rename plant" style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: "'Playfair Display', serif", fontSize: 23, color: 'var(--ink)', display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            {tree.name} <Icon emoji="✏️" size={13} />
          </button>
        )}
        <p style={{ fontSize: 13, color: 'var(--ink-2)', marginTop: 2 }}>
          {stageInfo.name} · planted {daysOld === 0 ? 'today' : `${daysOld} ${daysOld === 1 ? 'day' : 'days'} ago`}
        </p>
      </div>

      <div className="card" style={{ padding: '20px 16px', marginBottom: 16, background: 'linear-gradient(180deg, var(--pink-glow), var(--white))' }}>
        <div key={bump} style={{ animation: bump ? 'popIn 0.35s cubic-bezier(0.32,0.72,0,1) both' : undefined }}>
          <TreeArt stage={stage} />
        </div>
        <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--ink-2)', margin: '10px 0 14px' }}>{stageInfo.hint}</p>
        <div className="progress-bar"><div className="progress-fill" style={{ width: `${pct}%` }} /></div>
        <p style={{ fontSize: 12, color: 'var(--ink-2)', marginTop: 6, textAlign: 'center' }}>
          {next ? `${next.min - points} more ${next.min - points === 1 ? 'care' : 'cares'} until it becomes a ${next.name.toLowerCase()}` : 'Fully grown — keep it glowing ✨'}
        </p>
      </div>

      {/* Every stage the caladium goes through; the ones not reached yet are
          dimmed with the care points needed, so there's something to look
          forward to. */}
      <p style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--ink-2)', marginBottom: 10 }}>Growth journey</p>
      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 6, marginBottom: 18 }}>
        {TREE_STAGES.map((st, i) => {
          const reached = i <= stage;
          return (
            <div key={st.name} aria-current={i === stage ? 'step' : undefined}
              style={{ flexShrink: 0, width: 76, padding: '8px 4px 6px', borderRadius: 14, textAlign: 'center', background: i === stage ? 'var(--sakura-light)' : 'var(--white)', border: i === stage ? '2px solid var(--sakura-accent)' : '1px solid var(--border)' }}>
              <div style={{ opacity: reached ? 1 : 0.3, filter: reached ? 'none' : 'grayscale(1)' }}><TreeArt stage={i} maxWidth={56} /></div>
              <p style={{ fontSize: 11, fontWeight: 700, color: reached ? 'var(--ink)' : 'var(--ink-2)', marginTop: 2 }}>{st.name}</p>
              <p style={{ fontSize: 10, color: 'var(--ink-2)' }}>{reached ? '✓' : `${st.min} pts`}</p>
            </div>
          );
        })}
      </div>

      {/* My care buttons */}
      <p style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--ink-2)', marginBottom: 10 }}>Your care today</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 18 }}>
        {CARE_ACTIONS.map(a => {
          const done = doneToday.me.has(a.key);
          return (
            <button key={a.key} onClick={() => handleCare(a.key)} disabled={done} aria-label={done ? `${a.done} today` : a.label}
              style={{ padding: '14px 6px', borderRadius: 14, cursor: done ? 'default' : 'pointer', border: done ? '2px solid var(--sakura-accent)' : '1.5px solid var(--border)', background: done ? 'var(--sakura-light)' : 'var(--white)', color: done ? 'var(--sakura-deep)' : 'var(--ink)', fontWeight: 700, fontSize: 13, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, opacity: done ? 0.85 : 1 }}>
              <Icon emoji={done ? '✓' : a.emoji} size={22} />
              {done ? a.done : a.label}
            </button>
          );
        })}
      </div>

      {/* Both partners' status */}
      <p style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--ink-2)', marginBottom: 10 }}>Looking after it together</p>
      <div className="card" style={{ padding: '4px 16px', marginBottom: 16 }}>
        {[
          { name: currentUser as string, done: doneToday.me },
          ...(partnerName ? [{ name: partnerName, done: doneToday.partner }] : []),
        ].map((p, i) => (
          <div key={p.name} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderTop: i ? '1px solid var(--border)' : 'none' }}>
            <Avatar user={p.name} size={36} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink)' }}>{p.name}</p>
              <p style={{ fontSize: 12, color: 'var(--ink-2)' }}>{p.done.size === 0 ? 'Hasn’t visited today' : `${p.done.size}/3 done today`}</p>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              {CARE_ACTIONS.map(a => (
                <span key={a.key} title={a.label} style={{ opacity: p.done.has(a.key) ? 1 : 0.25, filter: p.done.has(a.key) ? 'none' : 'grayscale(1)' }}><Icon emoji={a.emoji} size={18} /></span>
              ))}
            </div>
          </div>
        ))}
        {!partnerName && <p style={{ fontSize: 12, color: 'var(--ink-2)', padding: '0 0 12px' }}>Link your partner to look after the plant together.</p>}
      </div>

      {bothFullyCaredToday && (
        <p style={{ textAlign: 'center', fontSize: 14, color: 'var(--sakura-deep)', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
          <Icon emoji="💞" size={16} /> You both cared for {tree.name} today
        </p>
      )}
    </div>
  );
}
