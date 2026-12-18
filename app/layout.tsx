import type { Metadata } from 'next';
import localFont from 'next/font/local';
import Link from 'next/link';
import { ICH, personName } from './beispieldaten';
import './globals.css';
import styles from './layout.module.css';

// Die Schrift liegt im Repository statt bei Google, damit Start und Build
// auch ohne Internet laufen.
const archivo = localFont({
  src: './schrift/archivo.woff2',
  weight: '100 900',
  declarations: [{ prop: 'font-stretch', value: '62% 125%' }],
});

export const metadata: Metadata = {
  title: { default: 'BorrowBuddy', template: '%s – BorrowBuddy' },
  description:
    'Gegenstände innerhalb der Schule ausleihen und verleihen: Adapter, Kabel, Taschenrechner, Fachbücher.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="de-CH" className={archivo.className}>
      <body>
        <a href="#inhalt" className={styles.sprunglink}>
          Zum Inhalt
        </a>
        <header className={styles.kopf}>
          <Link href="/" className={styles.name}>
            BorrowBuddy
          </Link>
          <nav className={styles.navigation} aria-label="Hauptnavigation">
            <Link href="/">Suchen</Link>
            <Link href="/ausleihen">Meine Ausleihen</Link>
          </nav>
          <p className={styles.person}>{personName(ICH)}</p>
        </header>
        <main id="inhalt">{children}</main>
      </body>
    </html>
  );
}
