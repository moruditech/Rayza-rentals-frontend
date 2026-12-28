'use client';

import type { ReportReason } from '@rayza/api-client';
import { ACTIONS, CONTACT, FLAG, REPORT, ROOM_PAGE } from '@rayza/content';
import { Dock, Icon, Modal, useToast } from '@rayza/ui';
import { createContext, useContext, useRef, useState, type ReactNode } from 'react';
import { browserApi, errorInfo } from '../../lib/browser-api';
import { useSaveToggle } from '../saved/room-save';
import { phoneText, readContactUrl } from './contact-link';
import { FlagDialog } from './flag-dialog';
import { LimitDialog } from './limit-dialog';
import { ReportDialog } from './report-dialog';

type Dialog =
  | { type: 'call'; url: string }
  | { type: 'limit'; text: string; retryAfterSeconds: number | undefined }
  | { type: 'report' }
  | { type: 'flag' };

interface Actions {
  slug: string;
  busy: boolean;
  contact: (channel: 'whatsapp' | 'call') => void;
  open: (type: 'report' | 'flag') => void;
  copyLink: () => void;
}

const ActionsContext = createContext<Actions | null>(null);
const useActions = () => {
  const actions = useContext(ActionsContext);
  if (!actions) throw new Error('Room actions need RoomActions');
  return actions;
};

/** Forgotten when the page is left. The API counts one flag per visitor anyway. */
const flagged = new Set<string>();

/** One place for the room's requests and dialogs, shared by the side panel and the phone dock. */
export function RoomActions({ slug, children }: { slug: string; children: ReactNode }) {
  const toast = useToast();
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [busy, setBusy] = useState(false);
  const running = useRef(false);
  const close = () => setDialog(null);

  async function request(limitText: string, run: () => Promise<void>) {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    try {
      await run();
    } catch (error) {
      const { kind, retryAfterSeconds } = errorInfo(error);
      if (kind === 'rate_limited') {
        setDialog({ type: 'limit', text: limitText, retryAfterSeconds });
      } else {
        setDialog(null);
        toast(kind === 'not_found' ? CONTACT.gone : CONTACT.failed, 'bad');
      }
    } finally {
      running.current = false;
      setBusy(false);
    }
  }

  const contact = (channel: 'whatsapp' | 'call') =>
    void request(CONTACT.limitNumbers, async () => {
      const reply = await (await browserApi()).contact(slug, channel);
      const link = readContactUrl(reply.url);
      if (!link) {
        toast(CONTACT.failed, 'bad');
        return;
      }
      if (link.kind === 'call') setDialog({ type: 'call', url: link.url });
      // Opens WhatsApp, or starts the call on a phone. Done after the dialog so it stays behind.
      window.location.assign(link.url);
    });

  const report = (reason: ReportReason, details: string) =>
    void request(CONTACT.limitSends, async () => {
      await (await browserApi()).report(slug, details ? { reason, details } : { reason });
      close();
      toast(REPORT.sent);
    });

  const flag = () =>
    void request(CONTACT.limitSends, async () => {
      await (await browserApi()).flagUnavailable(slug);
      flagged.add(slug);
      close();
      toast(FLAG.sent);
    });

  const open = (type: 'report' | 'flag') => {
    if (type === 'flag' && flagged.has(slug)) toast(FLAG.again);
    else setDialog({ type });
  };

  const copy = (text: string, done: string) => {
    const show = () => toast(text);
    if (!navigator.clipboard) show();
    else void navigator.clipboard.writeText(text).then(() => toast(done), show);
  };

  const copyLink = () =>
    copy(`${window.location.origin}/rooms/${encodeURIComponent(slug)}`, ACTIONS.linkCopied);

  return (
    <ActionsContext.Provider value={{ slug, busy, contact, open, copyLink }}>
      {children}
      {dialog?.type === 'call' ? (
        <Modal title={CONTACT.callTitle} onClose={close}>
          <p className="muted">{CONTACT.callHint}</p>
          <p className="rent">
            <a href={dialog.url}>{phoneText(dialog.url)}</a>
          </p>
          <p className="note">
            <b>{ROOM_PAGE.noteStrong}</b>
            {ROOM_PAGE.noteRest}
          </p>
          <div className="row-e">
            <button
              type="button"
              className="btn sm"
              onClick={() => copy(phoneText(dialog.url), CONTACT.copied)}
            >
              {CONTACT.copyNumber}
            </button>
            <button type="button" className="btn sm pri" onClick={close}>
              {CONTACT.close}
            </button>
          </div>
        </Modal>
      ) : null}
      {dialog?.type === 'limit' ? (
        <LimitDialog
          text={dialog.text}
          retryAfterSeconds={dialog.retryAfterSeconds}
          onClose={close}
        />
      ) : null}
      {dialog?.type === 'report' ? (
        <ReportDialog busy={busy} onSend={report} onClose={close} />
      ) : null}
      {dialog?.type === 'flag' ? <FlagDialog busy={busy} onSend={flag} onClose={close} /> : null}
    </ActionsContext.Provider>
  );
}

/** A coming soon room is rented already, so it cannot be reported as taken. */
export function PanelActions({ comingSoon = false }: { comingSoon?: boolean }) {
  const { slug, busy, contact, open, copyLink } = useActions();
  const { saved, toggle } = useSaveToggle(slug);
  return (
    <>
      <div className="cta">
        <button
          type="button"
          className="btn pri"
          disabled={busy}
          onClick={() => contact('whatsapp')}
        >
          <Icon name="chat" size={20} /> {ACTIONS.whatsapp}
        </button>
        <button type="button" className="btn" disabled={busy} onClick={() => contact('call')}>
          <Icon name="phone" size={20} /> {ACTIONS.call}
        </button>
      </div>
      <ul className="pl">
        <li>
          <button type="button" aria-pressed={saved} onClick={toggle}>
            <Icon name="bookmark" size={18} /> {saved ? ACTIONS.savedRemove : ACTIONS.save}
          </button>
        </li>
        <li>
          <button type="button" onClick={copyLink}>
            <Icon name="share" size={18} /> {ACTIONS.copyLink}
          </button>
        </li>
        <li>
          <button type="button" onClick={() => open('report')}>
            <Icon name="flag" size={18} /> {ACTIONS.report}
          </button>
        </li>
        {comingSoon ? null : (
          <li>
            <button type="button" onClick={() => open('flag')}>
              <Icon name="x" size={18} /> {ACTIONS.taken}
            </button>
          </li>
        )}
      </ul>
    </>
  );
}

export function DockActions() {
  const { slug, busy, contact } = useActions();
  const { saved, toggle } = useSaveToggle(slug);
  return (
    <Dock>
      <button type="button" className="btn pri" disabled={busy} onClick={() => contact('whatsapp')}>
        <Icon name="chat" size={20} /> {ACTIONS.whatsappShort}
      </button>
      <button type="button" className="btn" disabled={busy} onClick={() => contact('call')}>
        <Icon name="phone" size={20} /> {ACTIONS.callShort}
      </button>
      <button
        type="button"
        className="btn sv"
        aria-pressed={saved}
        aria-label={saved ? ACTIONS.removeSaved : ACTIONS.save}
        onClick={toggle}
      >
        <Icon name="bookmark" size={22} />
      </button>
    </Dock>
  );
}
