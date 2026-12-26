export const PARALLEL_UPLOADS = 2;

export interface Upload {
  key: number;
  file: File;
  status: 'waiting' | 'uploading' | 'failed';
  message?: string;
}

/** Sends files two at a time. A failed one stays until it is retried or removed. */
export function createUploadQueue(options: {
  send: (file: File) => Promise<void>;
  explain: (error: unknown) => string;
  onChange: (uploads: Upload[], done: number) => void;
  onIdle: (done: number) => void;
}) {
  let uploads: Upload[] = [];
  let done = 0;
  let running = 0;
  let nextKey = 0;

  const publish = () => options.onChange([...uploads], done);
  const set = (key: number, changes: Partial<Upload>) => {
    uploads = uploads.map((item) => (item.key === key ? { ...item, ...changes } : item));
  };

  function pump() {
    while (running < PARALLEL_UPLOADS) {
      const next = uploads.find((item) => item.status === 'waiting');
      if (!next) break;
      running += 1;
      set(next.key, { status: 'uploading', message: undefined });
      void options
        .send(next.file)
        .then(() => {
          uploads = uploads.filter((item) => item.key !== next.key);
          done += 1;
        })
        .catch((error: unknown) =>
          set(next.key, { status: 'failed', message: options.explain(error) }),
        )
        .finally(() => {
          running -= 1;
          pump();
          if (running === 0) {
            const sent = done;
            if (uploads.length === 0) done = 0;
            publish();
            options.onIdle(sent);
          }
        });
    }
    publish();
  }

  return {
    add(files: File[]) {
      if (running === 0) done = 0;
      uploads = [
        ...uploads,
        ...files.map((file) => ({ key: nextKey++, file, status: 'waiting' as const })),
      ];
      pump();
    },
    retry(key: number) {
      set(key, { status: 'waiting' });
      pump();
    },
    remove(key: number) {
      uploads = uploads.filter((item) => item.key !== key || item.status === 'uploading');
      publish();
    },
  };
}
