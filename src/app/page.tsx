import { ArrowDown, LayoutGrid } from 'lucide-react';

import { AppShell } from '@/components/app-shell';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Toaster } from '@/components/ui/sonner';
import { AccountMenu } from '@/features/auth/account-menu';
import { requireSession } from '@/features/auth/session';

export default async function Home() {
  const auth = await requireSession();
  const { user } = auth;
  const needsRefresh = 'needsRefresh' in auth && auth.needsRefresh === true;

  return (
    <AppShell
      account={<AccountMenu name={user.name} email={user.email} needsRefresh={needsRefresh} />}
    >
      <Toaster />
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-5 border-b pb-6">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-[1.75rem]">
              Workspace overview
            </h1>
            <p className="mt-2 leading-relaxed text-muted-foreground">
              A home for your projects and the work that moves them forward.
            </p>
          </div>
          <Button asChild size="lg" className="h-11 md:h-9">
            <a href="#boards">
              View boards
              <ArrowDown data-icon="inline-end" aria-hidden="true" />
            </a>
          </Button>
        </div>

        <section
          id="boards"
          tabIndex={-1}
          aria-labelledby="boards-title"
          className="mt-6 scroll-mt-20 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <h2 id="boards-title" className="mb-3 text-lg font-semibold tracking-tight">
            Boards
          </h2>
          <Card className="gap-0 border py-0 ring-0">
            <CardContent className="grid items-stretch p-0 lg:grid-cols-[1fr_0.8fr]">
              <div className="p-6 sm:p-8">
                <div className="grid size-10 place-items-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                  <LayoutGrid className="size-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-base font-semibold">No boards yet</h3>
                <p className="mt-2 max-w-xs leading-relaxed text-muted-foreground">
                  Your project boards will appear here when board management is available.
                </p>
              </div>
              <div
                aria-hidden="true"
                className="hidden items-center justify-center border-l bg-muted p-6 lg:flex"
              >
                <div className="w-full max-w-56 rounded-xl border bg-card p-3">
                  <div className="mb-3 flex items-center gap-2 border-b pb-2.5 text-muted-foreground">
                    <LayoutGrid className="size-4" />
                    <div className="h-1.5 w-16 rounded-full bg-border" />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="space-y-2 rounded-md bg-muted p-2">
                      <div className="h-4 rounded-sm border bg-card" />
                      <div className="h-4 rounded-sm border bg-card" />
                    </div>
                    <div className="rounded-md bg-muted p-2">
                      <div className="h-4 rounded-sm border bg-card" />
                    </div>
                    <div className="rounded-md bg-muted p-2" />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </AppShell>
  );
}
