import { cn } from '@repo/design-system/lib/utils';
// @ts-ignore
import { GeistMono } from 'geist/font/mono';
// @ts-ignore
import { GeistSans } from 'geist/font/sans';

export const fonts = cn(
  GeistSans.variable,
  GeistMono.variable,
  'touch-manipulation font-sans antialiased'
);
