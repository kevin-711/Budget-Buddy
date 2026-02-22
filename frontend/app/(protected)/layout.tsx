import ThemeRegistry from "@/theme/ThemeRegistry";
import Navbar from "@/components/Navbar";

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
