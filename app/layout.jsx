import "./globals.css";
import { Toaster } from "react-hot-toast";
import AuthProvider from "@/components/AuthProvider";

export const metadata = {
  title: "Yasiru | Multidisciplinary Engineer",
  description:
    "Portfolio of a Multidisciplinary Engineer specializing in Hardware, IoT, Software, PCB, and 3D Design.",
  keywords: [
    "Hardware Engineer",
    "IoT Developer",
    "Software Engineer",
    "PCB Designer",
    "3D Designer",
    "Portfolio",
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="antialiased" style={{ background: "#0b1120", color: "#f1f5f9" }}>
        <AuthProvider>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: "#111827",
                color: "#f1f5f9",
                border: "1px solid #1e3a5f",
                borderRadius: "12px",
                fontSize: "14px",
              },
              success: {
                iconTheme: { primary: "#3b82f6", secondary: "#0b1120" },
              },
              error: {
                iconTheme: { primary: "#ef4444", secondary: "#0b1120" },
              },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
