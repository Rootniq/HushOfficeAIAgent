import "./globals.css";

export const metadata = {
  title: "HushOffice AI Visual Studio",
  description: "Enterprise product configuration and 3D visualization workspace.",
  robots: { index: false, follow: false },
  icons: { icon: "/favicon.svg" }
};

export default function RootLayout({ children }) {
  return (
    <html lang="pl">
      <body>{children}</body>
    </html>
  );
}
