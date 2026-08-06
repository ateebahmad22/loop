import AuthProvider from "@/components/providers/AuthProvider";
import "./globals.css";

export const metadata = {
  title: "Project LOOP - AI Customer-Feedback Intelligence Platform",
  description: "Enterprise multi-channel AI customer feedback intelligence, theme clustering, RAG Q&A, and VoC report generation.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-[#08080a] text-zinc-100 antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
