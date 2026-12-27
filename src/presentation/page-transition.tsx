import { ViewTransition, type ReactNode } from "react";

/** Has to be the outermost wrapper of a page: React skips it inside another element. */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      {children}
    </ViewTransition>
  );
}
