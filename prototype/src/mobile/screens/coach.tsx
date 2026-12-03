import { useEffect, useRef, useState } from 'react';

import { CANNED, QUICK_REPLIES, type CoachMsg, type Proposal } from '../../data/coach';
import { GhostButton, IconButton, PrimaryButton } from '../../ui/button';
import { cn } from '../../ui/cn';
import { Icon } from '../../ui/icon';
import { useToast } from '../../ui/toast';
import { CoachMark } from '../coach-mark';
import { useApp } from '../store';

const TYPING_MS = 900;

function ProposalCard({ p, state, onAccept, onDecline, onUndo }: { p: Proposal; state: 'open' | 'accepted' | 'declined'; onAccept: () => void; onDecline: () => void; onUndo: () => void }) {
  return (
    <div className="w-full rounded-lg border border-brand/40 bg-surface p-4 shadow-card">
      <p className="flex items-center gap-2 text-sm font-semibold text-on-brand-soft">
        <Icon name="edit_calendar" size={18} /> Plan change · {p.title}
      </p>
      <ul className="mt-3 space-y-2">
        {p.changes.map((c) => (
          <li key={c.text} className="flex items-center gap-2 text-[15px] text-ink">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-sunken text-ink-2">
              <Icon name={c.icon} size={18} />
            </span>
            {c.text}
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm text-ink-3">
        <strong className="text-ink-2">Why:</strong> {p.reason}
      </p>
      {state === 'open' ? (
        <div className="mt-4 flex gap-2">
          <PrimaryButton size="md" label="Accept" icon="check" expand={false} className="flex-1" onClick={onAccept} />
          <GhostButton label="Not now" className="flex-1" onClick={onDecline} />
        </div>
      ) : (
        <div className="mt-4 flex items-center justify-between rounded-md bg-sunken px-3 py-2">
          <span className={cn('flex items-center gap-1.5 text-sm font-semibold', state === 'accepted' ? 'text-ok' : 'text-ink-3')}>
            <Icon name={state === 'accepted' ? 'check_circle' : 'do_not_disturb_on'} size={18} fill />
            {state === 'accepted' ? 'Plan updated for next week' : 'Kept your current plan'}
          </span>
          <button type="button" className="h-10 px-2 text-sm font-semibold text-link" onClick={onUndo}>
            Undo
          </button>
        </div>
      )}
    </div>
  );
}

export function CoachScreen() {
  const { s, set } = useApp();
  const toast = useToast();
  const [text, setText] = useState('');
  const [typing, setTyping] = useState(false);
  const [voice, setVoice] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [s.coach.length, typing]);

  const send = (msg: string) => {
    if (!msg.trim()) return;
    const id = `u${Date.now()}`;
    set((p) => ({ coach: [...p.coach, { id, from: 'me', text: msg }] }));
    setText('');
    setTyping(true);
    window.setTimeout(() => {
      setTyping(false);
      const replies: CoachMsg[] = CANNED[msg] ?? [{ id: `${id}r`, from: 'coach', text: "Good question. In the real app I'd answer from your workouts, meals and sleep. For this demo, try one of the suggestions below." }];
      set((p) => ({ coach: [...p.coach, ...replies.map((r) => ({ ...r, id: `${r.id}-${id}` }))] }));
    }, TYPING_MS);
  };

  const setProposal = (id: string, state: 'open' | 'accepted' | 'declined') => {
    set((p) => ({ coach: p.coach.map((m) => (m.id === id && 'proposal' in m ? { ...m, state } : m)) }));
    if (state === 'accepted') toast({ text: 'Next week is updated', icon: 'check_circle', undo: () => setProposal(id, 'open') });
  };

  return (
    <div className="flex h-full flex-col">
      <header className="flex shrink-0 items-center gap-3 border-b border-line-soft px-5 pt-2 pb-3">
        <CoachMark size={44} talking={typing || voice} />
        <div className="min-w-0 flex-1">
          <h1 className="text-xl text-ink">Max</h1>
          <p className="text-sm text-ink-3">{typing ? 'Typing…' : voice ? 'Listening…' : 'Your coach · knows your last 30 days'}</p>
        </div>
        <IconButton icon="calendar_month" label="Weekly review" onClick={() => send('Weekly check-in')} />
      </header>

      <div className="no-scrollbar min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
        {s.coach.map((m) => {
          if ('proposal' in m) return <ProposalCard key={m.id} p={m.proposal} state={m.state} onAccept={() => setProposal(m.id, 'accepted')} onDecline={() => setProposal(m.id, 'declined')} onUndo={() => setProposal(m.id, 'open')} />;
          if ('safety' in m)
            return (
              <div key={m.id} role="note" className="flex animate-rise gap-3 rounded-lg border border-warn/40 bg-warn-soft p-4">
                <Icon name="health_and_safety" fill className="text-on-warn-soft" />
                <div>
                  <p className="font-semibold text-on-warn-soft">Keeping you safe</p>
                  <p className="mt-1 text-[15px] text-on-warn-soft">{m.safety}</p>
                </div>
              </div>
            );
          const mine = m.from === 'me';
          return (
            <div key={m.id} className={cn('flex animate-rise items-end gap-2', mine && 'justify-end')}>
              {!mine ? <CoachMark size={28} /> : null}
              <p className={cn('max-w-[80%] rounded-[20px] px-4 py-2.5 text-[15px]', mine ? 'rounded-br-md bg-brand text-on-brand' : 'rounded-bl-md bg-surface text-ink shadow-card')}>{m.text}</p>
            </div>
          );
        })}
        {typing ? (
          <div className="flex items-end gap-2">
            <CoachMark size={28} />
            <span className="flex gap-1 rounded-[20px] rounded-bl-md bg-surface px-4 py-3.5 shadow-card" aria-label="Max is typing">
              {[0, 1, 2].map((i) => (
                <span key={i} className="size-2 rounded-full bg-ink-3" style={{ animation: `pulse-ring 1s ${i * 150}ms infinite` }} />
              ))}
            </span>
          </div>
        ) : null}
        <div ref={end} />
      </div>

      <div className="shrink-0 border-t border-line-soft bg-surface/90 pt-2 pb-3 backdrop-blur">
        <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 pb-2">
          {QUICK_REPLIES.map((q) => (
            <button key={q} type="button" onClick={() => send(q)} className="h-10 shrink-0 rounded-full border border-brand/40 bg-brand-soft px-4 text-sm font-semibold text-on-brand-soft">
              {q}
            </button>
          ))}
        </div>
        <form
          className="flex items-center gap-2 px-4"
          onSubmit={(e) => {
            e.preventDefault();
            send(text);
          }}
        >
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask Max anything" aria-label="Message" className="h-12 min-w-0 flex-1 rounded-full border border-line bg-canvas px-4 text-base text-ink outline-none placeholder:text-ink-3 focus:border-brand" />
          {text ? (
            <button type="submit" aria-label="Send" className="flex size-12 shrink-0 items-center justify-center rounded-full text-on-brand" style={{ background: 'var(--grad-brand)' }}>
              <Icon name="arrow_upward" />
            </button>
          ) : (
            <IconButton icon="mic" label={voice ? 'Stop voice mode' : 'Voice mode'} fill={voice} className={voice ? 'bg-brand text-on-brand' : ''} onClick={() => setVoice(!voice)} />
          )}
        </form>
      </div>
    </div>
  );
}
