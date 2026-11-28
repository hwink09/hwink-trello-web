import { House, LayoutGrid, PanelsTopLeft } from 'lucide-react';
import type { ReactNode } from 'react';

import { MobileNavigation } from '@/components/header/mobile-navigation';
import { ThemeToggle } from '@/components/theme-toggle';

const navigation = [
  { href: '#main-content', label: 'Overview', icon: House },
  { href: '#boards', label: 'Boards', icon: LayoutGrid },
] as const;

function SidebarNavigation() {
  return (
    <nav aria-label="Workspace">
      <ul className="grid gap-1">
        {navigation.map(({ href, label, icon: Icon }) => (
          <li key={href}>
            <a
              href={href}
              aria-current={href === '#main-content' ? 'page' : undefined}
              className="flex min-h-11 items-center gap-2.5 rounded-lg px-3 font-medium text-sidebar-foreground transition-colors duration-150 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sidebar-ring aria-[current=page]:bg-sidebar-primary aria-[current=page]:text-sidebar-primary-foreground motion-reduce:transition-none md:min-h-9"
            >
              <Icon className="size-4" aria-hidden="true" />
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function AppShell({ children, account }: { children: ReactNode; account: ReactNode }) {
  return (
    <div className="grid min-h-dvh md:grid-cols-[14rem_minmax(0,1fr)] lg:grid-cols-[15rem_minmax(0,1fr)]">
      <a
        href="#main-content"
        className="sr-only z-50 rounded-lg bg-primary px-4 py-2 font-medium text-primary-foreground focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:outline-2 focus:outline-offset-2 focus:outline-ring"
      >
        Skip to content
      </a>
      <aside className="hidden border-r border-sidebar-border bg-sidebar p-3 md:block">
        <div className="sticky top-3">
          <div className="mb-6 flex items-center gap-2.5 px-2 pt-1 pb-2">
            <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
              <PanelsTopLeft className="size-4" aria-hidden="true" />
            </span>
            <span className="text-base font-semibold tracking-tight">Hwink</span>
          </div>
          <p className="mb-2 px-3 text-xs font-medium text-muted-foreground">Workspace</p>
          <SidebarNavigation />
        </div>
      </aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between gap-3 border-b bg-card px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <div className="md:hidden">
              <MobileNavigation>
                <SidebarNavigation />
              </MobileNavigation>
            </div>
            <span className="font-semibold md:hidden">Hwink</span>
            <span className="hidden font-medium text-muted-foreground md:inline">Workspace</span>
            <span className="hidden text-muted-foreground md:inline" aria-hidden="true">
              /
            </span>
            <span className="hidden font-medium md:inline">Overview</span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />
            {account}
          </div>
        </header>
        <main
          id="main-content"
          tabIndex={-1}
          className="min-w-0 scroll-mt-16 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
