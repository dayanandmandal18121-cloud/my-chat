import './globals.css';

export const metadata = {
  title: 'My Chat',
  description: 'Chat application',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}