'use client';

import { WAITING } from '@rayza/content';
import { useState } from 'react';
import { browserApi } from '../../lib/browser-api';

/** A button, not an automatic call, so that mail scanners opening the link change nothing. */
export function Leave({ token }: { token: string }) {
  const [state, setState] = useState<'ready' | 'busy' | 'done' | 'failed'>('ready');

  async function leave() {
    setState('busy');
    try {
      await (await browserApi()).leaveWaitingList(token);
      setState('done');
    } catch {
      setState('failed');
    }
  }

  if (state === 'done') {
    return (
      <p className="lede" role="status">
        {WAITING.left}
      </p>
    );
  }
  return (
    <>
      <button
        type="button"
        className="btn pri"
        disabled={state === 'busy'}
        onClick={() => void leave()}
      >
        {WAITING.leave}
      </button>
      {state === 'failed' ? <p role="alert">{WAITING.failed}</p> : null}
    </>
  );
}
