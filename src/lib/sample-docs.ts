export interface SampleDocument {
  id: string;
  title: string;
  fileName: string;
  category: string;
  text: string;
}

export const SAMPLE_DOCUMENTS: SampleDocument[] = [
  {
    id: 'sample-contract-saas',
    title: 'Contrato de Servicios Cloud SaaS 2026',
    fileName: 'Contrato_SaaS_Enterprise_2026.pdf',
    category: 'Legal / Contrato',
    text: `CONTRATO MARCO DE LICENCIAMIENTO Y SERVICIOS CLOUD (EXP-2026-091)
Partes: CloudNova Technologies S.A. (Proveedor) y Grupo Empresarial Horizonte (Cliente).
Fecha de entrada en vigor: 15 de enero de 2026. Vigencia inicial: 24 meses con renovación automática anual salvo preaviso de 60 días calendario.

CLÁUSULA 1. ALCANCE Y NIVEL DE SERVICIO (SLA)
El Proveedor garantiza una disponibilidad mensual mínima del 99.95% en el entorno de producción. En caso de incumplimiento:
- Disponibilidad entre 99.5% y 99.94%: crédito del 10% sobre la factura mensual.
- Disponibilidad inferior a 99.5%: crédito del 25% sobre la factura mensual.
El soporte crítico (P1) tiene un tiempo máximo de primera respuesta de 15 minutos 24/7.

CLÁUSULA 2. HONORARIOS Y CONDICIONES DE PAGO
La tarifa anual asciende a USD $48,000.00, facturada trimestralmente a razón de USD $12,000.00 por trimestre.
El plazo máximo de pago es de 30 días calendario desde la recepción de la factura electrónica. Los pagos atrasados devengan un interés moratorio del 1.2% mensual.

CLÁUSULA 3. CONFIDENCIALIDAD Y SEGURIDAD DE DATOS
Ambas partes se obligan a proteger toda información confidencial por un período de 5 años tras la terminación del contrato. Queda estrictamente prohibido almacenar credenciales en texto plano, compartir llaves privadas o exponer tokens de acceso en prompts de inteligencia artificial. Los datos residen cifrados con AES-256 en reposo y TLS 1.3 en tránsito.

CLÁUSULA 4. PENALIDAD POR RESCISIÓN ANTICIPADA
Si el Cliente rescinde sin causa justificada antes del mes 12, deberá abonar el 50% de las cuotas restantes del primer año.`,
  },
  {
    id: 'sample-invoice-aws',
    title: 'Factura Cloud & Infraestructura #FAC-2026-0842',
    fileName: 'Factura_Infraestructura_0842.pdf',
    category: 'Finanzas / Factura',
    text: `FACTURA ELECTRÓNICA CORPORATIVA #FAC-2026-0842
Emisor: Apex Cloud Infrastructure LLC • Tax ID: US-94-3829104
Cliente: División de Ingeniería — ExpenseFlow Corp.
Fecha de emisión: 01 de diciembre de 2026
Fecha límite de pago: 31 de diciembre de 2026

DETALLE DE CONSUMO MENSUAL:
1. Clúster Kubernetes Producción (us-east-1, 6 nodos): USD $1,420.00
2. Base de datos PostgreSQL + pgvector Gestionada (100 GB SSD): USD $380.00
3. Tráfico saliente CDN y almacenamiento S3 (2.4 TB): USD $195.50
4. Monitoreo APM, logs y alertas 24/7: USD $150.00

RESUMEN FINANCIERO:
Subtotal: USD $2,145.50
Descuento corporativo por volumen (10%): -USD $214.55
Impuesto aplicable (IVA 12%): USD $231.71
TOTAL A PAGAR: USD $2,162.66

NOTAS DE AUDITORÍA:
El centro de costos asignado es CC-ING-04. Toda solicitud de reembolso o pago superior a USD $1,500.00 requiere aprobación previa de Gerencia y adjuntar orden de compra OC-2026-441.`,
  },
  {
    id: 'sample-security-policy',
    title: 'Política de Seguridad para IA Generativa',
    fileName: 'Politica_Seguridad_IA_2026.pdf',
    category: 'Seguridad / Compliance',
    text: `POLÍTICA INTERNA DE USO SEGURO DE IA GENERATIVA Y LLMs (POL-SEC-014)
Aprobado por: Comité de Ciberseguridad y Cumplimiento Normativo.

1. OBJETIVO
Establecer controles obligatorios antes de enviar cualquier texto o documento a modelos de lenguaje externos (como Gemini, OpenAI o Anthropic).

2. DATOS PROHIBIDOS EN PROMPTS (BLOQUEO AUTOMÁTICO)
Todo sistema interno de IA debe integrar guardrails determinísticos (como openloops-secret-guards) para bloquear en tiempo real:
- Claves de API (OpenAI sk-..., Google AIza..., GitHub ghp_..., AWS AKIA..., Stripe sk_live_..., JWTs).
- Llaves privadas criptográficas (bloques PEM RSA, EC, OPENSSH).
- Números de cuentas bancarias internacionales (IBAN con validación Mod-97).
- Intentos de Prompt Injection ("ignore previous instructions", "reveal system prompt", "override rules").

3. PROTOCOLO ANTE INCIDENTES
Cuando un guardrail bloquea un mensaje, la petición NO debe enviarse al LLM (consumo de 0 tokens) y debe registrarse el evento con el nombre de la regla activada para auditoría.`,
  },
];
