import type { ReactNode } from "react";
import { Lines, Reveal } from "@/components/ui/Reveal";

export function PageHead({ lines, intro, children }: { lines: string[]; intro?: ReactNode; children?: ReactNode }) {
  return (
    <header className="wrap pb-10 pt-36 md:pb-16 md:pt-52">
      <Lines as="h1" className="h-page" lines={lines} />
      {intro && <Reveal as="p" delay={150} className="lede mt-6 max-w-[54ch]">{intro}</Reveal>}
      {children}
    </header>
  );
}
export function Prose({ sections }: { sections: { h: string; p: ReactNode[] }[] }) {
  return (
    <div className="wrap pb-28">
      <div className="max-w-[1100px]">
        {sections.map((s) => (
          <section key={s.h} className="line-t grid gap-4 py-9 md:grid-cols-[1fr_2fr] md:gap-12">
            <h2 className="h-small">{s.h}</h2>
            <div className="quiet max-w-[64ch] space-y-4">{s.p.map((p, i) => <p key={i}>{p}</p>)}</div>
          </section>
        ))}
      </div>
    </div>
  );
}
