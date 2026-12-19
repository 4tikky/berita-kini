import type { ReactNode } from 'react';

export function SectionHeading({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <h2 className="section-heading" id={id}>
      {children}
    </h2>
  );
}
