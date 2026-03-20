import ThemeRegistry from "@/theme/ThemeRegistry";
import "./globals.css";

export const metadata = {
  title: "BudgetBuddy",
  description: "Track your finances.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <ThemeRegistry>{children}</ThemeRegistry>
      </body>
    </html>
  );
}
