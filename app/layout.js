import { Toaster } from "react-hot-toast";
import "./globals.css";

export const metadata = {
  title: "SalonBook",
  description: "Book salon services online with SalonBook",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Toaster position="top-right" />
      </body>
    </html>
  );
}