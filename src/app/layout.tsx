import './globals.css';

import type {Metadata} from 'next';
import type {ReactNode} from 'react';

import QueryProvider from '@/providers/QueryProvider';
import {SettingsProvider} from '@/providers/SettingsProvider';

export const metadata: Metadata = {
  title: 'Locations Web POC',
  description:
    'Web POC mirroring the mobile Locations experience — MapLibre clustering + slim GeoJSON backend.',
};

export default function RootLayout({children}: {children: ReactNode}) {
  return (
    <html lang="en">
      <body>
        <SettingsProvider>
          <QueryProvider>{children}</QueryProvider>
        </SettingsProvider>
      </body>
    </html>
  );
}
