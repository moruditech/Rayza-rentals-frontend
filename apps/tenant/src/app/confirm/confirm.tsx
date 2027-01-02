'use client';

import { WAITING } from '@rayza/content';
import { useState } from 'react';
import { browserApi, errorInfo } from '../../lib/browser-api';

/** A button, not an automatic call, so that mail scanners opening the link change nothing. */
export function Confirm({ token }: { token: string }) {
  const [state, setState] = useState<'ready' | 'busy' | 'done' | 'expired' | 'failed'>('ready');

  async function confirm() {
    setState('busy');
    try {
      await (await browserApi()).confirmEmail(token);
      setState('done');
    } catch (failure) {
      setState(errorInfo(failure).kind === 'not_found' ? 'expired' : 'failed');
    }
  }

  if (state === 'done' || state === 'expired') {
    return (
      <p className="lede" role="status">
        {state === 'done' ? WAITING.confirmed : WAITING.expired}
      </p>
    );
  }
  return (
    <>
      <button
        type="button"
        className="btn pri"
        disabled={state === 'busy'}
        onClick={() => void confirm()}
      >
        {WAITING.confirm}
      </button>
      {state === 'failed' ? <p role="alert">{WAITING.failed}</p> : null}
    </>
  );
}
