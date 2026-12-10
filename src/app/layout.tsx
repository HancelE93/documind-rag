import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'DocuMind AI — Chat con PDFs (RAG) + openloops-secret-guards',
  description:
    'Asistente RAG con Gemini API y Supabase pgvector protegido en tiempo real por openloops-secret-guards contra fugas de API keys, IBANs y prompt injections.',
  openGraph: {
    title: 'DocuMind AI — Secure RAG with PDFs',
    description:
      'Chat inteligente sobre contratos y facturas con guardrails determinísticos (openloops-secret-guards) antes de llamar al LLM.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
