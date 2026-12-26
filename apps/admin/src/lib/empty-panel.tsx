/** An empty queue. */
export function EmptyPanel({ title, text }: { title: string; text?: string }) {
  return (
    <div className="pn">
      <div className="empty-a">
        <b className="ink">{title}</b>
        <br />
        {text}
      </div>
    </div>
  );
}
