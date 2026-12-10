import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Phénix — L'agenda des sorties",
  description: "Phénix, déploie tes ailes ! L'agenda des sorties sportives, culturelles et de loisirs adaptées.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
