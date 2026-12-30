/** Re-mounts on every navigation: a blush veil lifts while the new page fades up. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <><div aria-hidden className="page-veil pointer-events-none fixed inset-0 z-40 bg-petal" /><div className="page-in">{children}</div></>;
}
