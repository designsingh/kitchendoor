/** A scrap of paper taped by the pass. Handwriting font, slight tilt. Decorative text only: never carries facts we'd need to be read. */
export function TapeNote({ children, className = '', right = false }: { children: React.ReactNode; className?: string; right?: boolean }) {
  return <p className={`tape-note ${right ? 'tape-note-r' : ''} ${className}`}>{children}</p>;
}
