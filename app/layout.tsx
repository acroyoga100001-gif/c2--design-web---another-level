import type { Metadata } from 'next';
import { Open_Sans, Playfair_Display } from 'next/font/google';
import './globals.css';
import { AppProvider } from '@/context/AppContext';
import { BookEditorProvider } from '@/context/BookEditorContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Chatbot from '@/components/Chatbot';

const openSans = Open_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  weight: ['400', '600', '700'],
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-heading',
  weight: ['400', '500', '600', '700', '800'],
});

export const metadata: Metadata = {
  title: 'ANOTHER LEVEL | Transformative Events & Connection',
  description: 'Creating spaces for Radical Transformation',
  icons: {
    icon: 'https://anotherlevel.no/wp-content/uploads/2024/12/ANOTHER_LEVEL-removebg-preview-e1734292467254.png',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${openSans.variable} ${playfair.variable}`}>
      <body className="font-sans">
        <AppProvider>
          <BookEditorProvider>
            <div className="relative font-sans selection:bg-brand-accent selection:text-white bg-[#F7FAFC]">
              <Navbar />
              <main>{children}</main>
              <Footer />
              <Chatbot />
            </div>
          </BookEditorProvider>
        </AppProvider>
      </body>
    </html>
  );
}

