import ThemeRegistry from "@/theme/ThemeRegistry";
import Navbar from "@/components/Navbar";

import "./globals.css";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        <ThemeRegistry>{children}</ThemeRegistry>
      </body>
    </html>
  );
}
