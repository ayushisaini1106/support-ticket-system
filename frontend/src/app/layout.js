
import "./globals.css";

export const metadata = {
  title: "TicketFlow | Support Management",
  description:
    "A professional support ticket management platform for teams and customers.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
