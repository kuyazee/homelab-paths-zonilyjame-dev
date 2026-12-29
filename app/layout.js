import "@fontsource-variable/geist";
import "@fontsource/ibm-plex-mono/500.css";
import "./style.css";
export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
