import { PHOTOS } from '@rayza/content';
import { Button, Icon } from '@rayza/ui';
import type { Upload } from './queue';

export function UploadList({
  uploads,
  done,
  onRetry,
  onDismiss,
}: {
  uploads: Upload[];
  done: number;
  onRetry: (key: number) => void;
  onDismiss: (key: number) => void;
}) {
  if (uploads.length === 0) return null;
  const total = done + uploads.length;
  return (
    <div className="ups">
      <progress value={done} max={total} aria-label={PHOTOS.progress(done, total)} />
      <p className="hint" role="status">
        {PHOTOS.progress(done, total)}
      </p>
      <ul>
        {uploads.map((upload) => (
          <li key={upload.key}>
            <span className="up-n">{upload.file.name}</span>
            {upload.status === 'failed' ? (
              <>
                <span className="err">{upload.message}</span>
                <Button size="xs" onClick={() => onRetry(upload.key)}>
                  {PHOTOS.retry}
                </Button>
                <Button
                  size="xs"
                  aria-label={PHOTOS.dismiss(upload.file.name)}
                  onClick={() => onDismiss(upload.key)}
                >
                  <Icon name="x" size={18} />
                </Button>
              </>
            ) : (
              <span className="hint">
                {upload.status === 'uploading' ? PHOTOS.uploading : PHOTOS.waiting}
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
