'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogoutButton } from '@/components/form/logout-button';

const links = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/orders', label: 'Orders' },
  { href: '/invoices', label: 'Invoices' },
];

export function ProtectedHeader() {
  const pathname = usePathname();

  return (
    <header className="flex items-center justify-between border-b bg-background px-6 py-3">
      <nav className="flex items-center gap-4 text-sm">
        {links.map((link) => {
          const isActive =
            pathname === link.href || pathname === `/protected${link.href}`;

          return (
            <Link
              key={link.href}
              href={link.href}
              className={`underline-offset-4 transition-colors ${
                isActive
                  ? 'text-foreground font-medium'
                  : 'text-muted-foreground hover:text-foreground hover:underline'
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>

      <LogoutButton />
    </header>
  );
}

