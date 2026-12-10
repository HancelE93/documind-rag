<div align="center">

<br />

# 🛡️ DocuMind AI
### Chat RAG con PDFs + Guardrails Determinísticos con `openloops-secret-guards`

<p>
  <strong>Aplicación Full-Stack de IA Generativa</strong> construida con <strong>Next.js 15</strong>, <strong>Supabase (<code>pgvector</code>)</strong> y <strong>Gemini 3.5 Flash Lite</strong>.<br />
  Intercepta y bloquea fugas de secretos (API keys, llaves privadas PEM, IBANs) e intentos de <em>Prompt Injection</em> <strong>antes</strong> de consumir tokens del LLM.
</p>

<p>
  <a href="https://documind-rag-three.vercel.app/">
    <img src="https://img.shields.io/badge/Live_Demo-Ver_en_Vercel-10B981?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo en Vercel" />
  </a>
</p>

<p>
  <a href="https://documind-rag-three.vercel.app/"><strong>🌐 Demo en Vivo</strong></a> •
  <a href="#-despliegue-en-vercel-demo-en-1-clic"><strong>🚀 Desplegar Demo</strong></a> •
  <a href="#-arquitectura-y-flujo-rag-seguro"><strong>🏗️ Arquitectura</strong></a> •
  <a href="#-modo-dual-demo-vs-live-rag"><strong>⚡ Modo Dual</strong></a> •
  <a href="#-instalación-local"><strong>💻 Instalación</strong></a> •
  <a href="#-endpoints-de-la-api"><strong>📡 API</strong></a>
</p>

<p>
  <img src="https://img.shields.io/badge/Next.js-15.2-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 15" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript 5.7" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" />
  <img src="https://img.shields.io/badge/Supabase-pgvector-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase pgvector" />
  <img src="https://img.shields.io/badge/Gemini-3.5_Flash_Lite-4285F4?style=for-the-badge&logo=googlegemini&logoColor=white" alt="Gemini API" />
  <img src="https://img.shields.io/badge/Security-openloops--secret--guards-E11D48?style=for-the-badge" alt="openloops-secret-guards" />
</p>

</div>

---

## 🎯 ¿Por qué DocuMind AI?

En aplicaciones empresariales con LLMs, enviar documentos o prompts sin sanitizar expone credenciales sensibles y dispara costos innecesarios ante ataques de *Prompt Injection*. **DocuMind AI** resuelve esto con una **compuerta de seguridad determinística en el servidor** que audita tanto la ingesta de PDFs como cada pregunta del usuario en milisegundos, garantizando **0 tokens consumidos** cuando se detecta una amenaza.

> [!TIP]
> **Listo para Portafolio:** Incluye un **Modo Dual** que permite probar la aplicación al instante sin configurar API keys (con 3 documentos de ejemplo y ejecución 100% real de los guardrails en el servidor), o escalar a **Modo Live** conectando Gemini API + Supabase `pgvector`.

---

## 🏗️ Arquitectura y Flujo RAG Seguro

```mermaid
flowchart LR
    A["👤 Usuario / PDF"] --> B["🛡️ openloops-secret-guards<br/>(API Keys, PEM, IBAN, Injection)"]
    B -->|"❌ Amenaza detectada"| C["🚫 Bloqueo Inmediato<br/>(0 tokens · Latencia en ms)"]
    B -->|"✅ Input seguro"| D{"¿Modo Live configurado?"}
    D -->|"Sí (Supabase + Gemini)"| E["🔎 Supabase pgvector<br/>(gemini-embedding-001 · 768d)"]
    D -->|"No (Demo Instantáneo)"| F["⚡ Buscador Semántico Local<br/>(3 docs precargados + PDFs)"]
    E --> G["🤖 Gemini 3.5 Flash Lite<br/>(Respuesta con citas)"]
    F --> G
```

### Capacidades Clave

| Característica | Descripción |
| :--- | :--- |
| **🛡️ Guardrails Determinísticos** | Ejecuta `allSecretGuards` de `openloops-secret-guards` en `/api/ingest` y `/api/chat` antes de generar embeddings o llamar al LLM. |
| **📄 Ingesta Real de PDFs** | Extrae texto con `unpdf` (límite de 6 MB), fragmenta con solapamiento y escanea el contenido en busca de secretos expuestos. |
| **⚡ Simulador de Ataques en Vivo** | Pruebas de 1 clic desde la interfaz para validar el bloqueo de API Keys (`sk-proj-...`), IBANs, llaves privadas PEM y *Prompt Injection*. |
| **🔎 Búsqueda Vectorial (`pgvector`)** | Almacena fragmentos y embeddings de 768 dimensiones en PostgreSQL con índice `ivfflat` y función RPC `match_document_chunks`. |

---

## ⚡ Modo Dual: Demo vs. Live RAG

| Capacidad | 🟢 Modo Demo (Sin API Keys) | 🚀 Modo Live (Gemini + Supabase) |
| :--- | :--- | :--- |
| **Seguridad (`openloops-secret-guards`)** | ✅ 100% real en el servidor | ✅ 100% real en el servidor |
| **Documentos precargados** | 3 documentos (Contrato SaaS, Factura Cloud, etc.) | Persistencia real en PostgreSQL |
| **Subida de PDFs (`unpdf`)** | ✅ Extracción y chunking real | ✅ Extracción + Embeddings (`gemini-embedding-001`) |
| **Búsqueda semántica** | Scorer local por fragmentos | Similitud coseno en Supabase `pgvector` |
| **Generación de respuestas** | Síntesis determinística con citas | **Gemini 3.5 Flash Lite** |

---

## 🛠️ Stack Tecnológico

- **Framework:** Next.js 15 (App Router + Turbopack) & React 19
- **Lenguaje:** TypeScript 5.7 (`strict` typechecking)
- **Estilos e Iconos:** Tailwind CSS v4 & `lucide-react`
- **IA & Embeddings:** Google Gemini API (`gemini-3.5-flash-lite` & `gemini-embedding-001`)
- **Base de Datos Vectorial:** Supabase (`@supabase/supabase-js` + `pgvector`)
- **Procesamiento PDF:** `unpdf`
- **Seguridad LLM:** `openloops` & `openloops-secret-guards`

---

## 📁 Estructura del Proyecto

```text
documind-rag/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── chat/route.ts      # Gate de seguridad + RAG + Gemini 3.5 Flash Lite
│   │   │   ├── health/route.ts    # Estado del sistema, modo activo y guards cargados
│   │   │   └── ingest/route.ts    # Extracción PDF (unpdf) + chunking + pgvector
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   └── DocuMindApp.tsx        # Interfaz interactiva + simulador de ataques
│   └── lib/
│       ├── rag-engine.ts          # Cliente Supabase, embeddings Gemini y fallback demo
│       ├── sample-docs.ts         # Documentos precargados para Modo Demo
│       └── security-guard.ts      # Wrapper de openloops-secret-guards con métricas
├── supabase/
│   └── schema.sql                 # Tablas documents, document_chunks e índice ivfflat
├── .env.example                   # Plantilla de variables de entorno
└── package.json
```

---

## 📡 Endpoints de la API

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Devuelve el estado del servidor, el modo activo (`live` o `demo`), disponibilidad de Gemini/Supabase y los guards cargados. |
| `POST` | `/api/ingest` | Recibe un PDF (`multipart/form-data`, máx. 6 MB) o texto JSON, extrae el contenido, ejecuta los guardrails e indexa los fragmentos. |
| `POST` | `/api/chat` | Audita la pregunta con `openloops-secret-guards`; si es segura, recupera los fragmentos relevantes y genera la respuesta. |

---

## 💻 Instalación Local

```powershell
# 1. Clonar el repositorio
git clone https://github.com/HancelE93/documind-rag.git
cd documind-rag

# 2. Instalar dependencias
npm install

# 3. (Opcional) Configurar variables para Modo Live RAG
copy .env.example .env.local
```

Si deseas activar el **Modo Live**, completa `.env.local` y ejecuta [`supabase/schema.sql`](supabase/schema.sql) en el **SQL Editor** de tu proyecto en Supabase:

```env
GEMINI_API_KEY=tu_api_key_de_google_ai_studio
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
SUPABASE_SERVICE_ROLE_KEY=tu_service_role_key
```

```powershell
# 4. Iniciar en desarrollo
npm run dev
```

Abre `http://localhost:3000` en tu navegador.

### Scripts Disponibles

```powershell
npm run dev        # Servidor de desarrollo con Turbopack
npm run build      # Compilación de producción
npm run start      # Servidor de producción
npm run typecheck  # Verificación de tipos con TypeScript
npm run lint       # Linter de Next.js
```

---

## 🚀 Despliegue en Vercel (Demo en 1 Clic)

1. Sube este repositorio a tu cuenta de **GitHub**.
2. Ve a [vercel.com/new](https://vercel.com/new) e importa el repositorio `documind-rag`.
3. Haz clic en **Deploy**:
   - **Sin variables de entorno:** La aplicación se desplegará inmediatamente en **Modo Demo**, ideal para mostrar en tu portafolio sin exponer costos ni claves.
   - **Con variables de entorno:** Agrega `GEMINI_API_KEY`, `NEXT_PUBLIC_SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY` en *Project Settings → Environment Variables* para habilitar el **Modo Live**.

---

<div align="center">
  <sub>Desarrollado con ❤️ usando Next.js 15, Supabase pgvector, Gemini API y <code>openloops-secret-guards</code>.</sub>
</div>
