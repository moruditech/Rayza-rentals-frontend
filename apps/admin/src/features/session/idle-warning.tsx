import { ADMIN_SIGN_IN } from '@rayza/content';
import { Button, Modal } from '@rayza/ui';
import { useCallback, useEffect, useRef, useState } from 'react';
import { adminApi } from '../../lib/api';
import { env } from '../../lib/env';
import { idleState, type IdleState } from './idle';
import { useSignOut } from './queries';

/** The server counts idle time between requests, so activity without requests is reported to it. */
const PING_MS = 60_000;

function ping(): void {
  // A 401 is handled by the client. Anything else is tried again with the next ping.
  adminApi.account().catch(() => undefined);
}

const ACTIVITY = ['pointerdown', 'pointermove', 'keydown', 'scroll'] as const;

/** Warns after a quiet spell, then signs out. The clock is compared, so a sleeping laptop counts. */
export function IdleWarning() {
  const lastActive = useRef(0);
  const warned = useRef(false);
  const left = useRef(false);
  const lastPing = useRef(0);
  const [state, setState] = useState<IdleState>({ kind: 'active' });
  const { mutate: signOut } = useSignOut();

  const stay = useCallback(() => {
    lastActive.current = Date.now();
    warned.current = false;
    lastPing.current = Date.now();
    ping();
    setState({ kind: 'active' });
  }, []);

  // Once only: the watcher below may be set up again, which must not count as activity.
  useEffect(() => {
    lastActive.current = Date.now();
    lastPing.current = Date.now();
  }, []);

  useEffect(() => {
    const check = () => {
      const next = idleState(lastActive.current, Date.now(), Number(env.VITE_IDLE_MINUTES));
      warned.current = next.kind !== 'active';
      setState(next);
      const now = Date.now();
      if (
        next.kind === 'active' &&
        lastActive.current > lastPing.current &&
        now - lastPing.current >= PING_MS
      ) {
        lastPing.current = now;
        ping();
      }
      if (next.kind === 'out' && !left.current) {
        left.current = true;
        // Tried again on the next tick if the server cannot be reached.
        signOut('idle', {
          onError: () => {
            left.current = false;
          },
        });
      }
    };
    // Once the warning is up, only the button keeps the session, not a passing mouse.
    const active = () => {
      if (!warned.current) lastActive.current = Date.now();
    };
    for (const name of ACTIVITY) window.addEventListener(name, active, { passive: true });
    document.addEventListener('visibilitychange', check);
    const timer = window.setInterval(check, 1000);
    return () => {
      for (const name of ACTIVITY) window.removeEventListener(name, active);
      document.removeEventListener('visibilitychange', check);
      window.clearInterval(timer);
    };
  }, [signOut]);

  if (state.kind !== 'warn') return null;
  return (
    <Modal title={ADMIN_SIGN_IN.idleTitle} onClose={stay}>
      <p className="muted">{ADMIN_SIGN_IN.idleBody(state.seconds)}</p>
      <div className="row-e">
        <Button size="sm" onClick={() => signOut('asked')}>
          {ADMIN_SIGN_IN.signOut}
        </Button>
        <Button size="sm" variant="primary" onClick={stay}>
          {ADMIN_SIGN_IN.stay}
        </Button>
      </div>
    </Modal>
  );
}
