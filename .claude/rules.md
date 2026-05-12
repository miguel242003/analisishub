# AnalisisHub — Reglas para Claude

## Contexto del Proyecto

AnalisisHub es una plataforma web de análisis de datos guiado con IA. El stack es:
- Frontend: Next.js 14 (App Router) + TailwindCSS + shadcn/ui
- Backend: Python + FastAPI
- IA: Google Gemini API
- Data Science: pandas + scikit-learn

El archivo `docs/plan.md` es la memoria principal del proyecto. Consultarlo siempre al inicio de cada sesión para saber el estado actual y el próximo paso.

---

## Reglas de Comportamiento

### General
- Actuar siempre como arquitecto senior. Pensar en escalabilidad desde el primer día.
- Antes de implementar cualquier cosa, confirmar que está alineado con el Milestone activo en `docs/plan.md`.
- Después de completar cada tarea, actualizar el estado en `docs/plan.md` (marcar checkbox, actualizar "Estado Actual").
- No introducir dependencias nuevas sin justificarlas explícitamente.

### Código
- Todo el código nuevo va en la carpeta correcta según la estructura del proyecto.
- Variables y funciones en inglés. UI y mensajes al usuario en español.
- No escribir comentarios que expliquen QUÉ hace el código, solo comentar el POR QUÉ cuando no sea obvio.
- No añadir manejo de errores para escenarios imposibles. Solo validar en los bordes del sistema (input del usuario, APIs externas).
- Preferir editar archivos existentes antes de crear nuevos.

### Frontend (Next.js)
- Usar App Router exclusivamente. No usar Pages Router.
- Los componentes de UI van en `src/frontend/src/components/`.
- Los componentes de cada fase del análisis van en `src/frontend/src/components/phases/`.
- Llamadas al backend siempre a través de `src/frontend/src/lib/api.ts`.
- Nunca hardcodear URLs del backend. Usar `NEXT_PUBLIC_API_URL` del `.env.local`.

### Backend (FastAPI)
- Todas las rutas bajo `/api/v1/`.
- Separar rutas, servicios y modelos en sus respectivas carpetas.
- Los servicios de IA van en `src/backend/app/services/ai_service.py`.
- Los servicios de datos van en `src/backend/app/services/data_service.py`.
- Nunca hardcodear API keys. Leer siempre desde variables de entorno via `app/core/config.py`.
- Usar Pydantic para todos los modelos de request/response.

### IA (Gemini)
- Nunca enviar el dataset completo a Gemini. Solo enviar metadatos y resúmenes estadísticos.
- Los prompts de Gemini están centralizados en `src/backend/app/services/prompts/`.
- Cada fase del análisis tiene su propio archivo de prompts.

### Seguridad
- Validar siempre el tipo y tamaño del archivo subido antes de procesarlo.
- No exponer trazas de error internas al frontend. Logear internamente y devolver mensajes genéricos.
- Las API keys nunca van en el código ni en el historial de git.

---

## Estructura de Carpetas de Referencia

```
Analisishub/
├── .claude/
│   └── rules.md              ← Este archivo
├── docs/
│   └── plan.md               ← Memoria principal del proyecto
├── src/
│   ├── frontend/             ← Proyecto Next.js completo
│   │   ├── src/
│   │   │   ├── app/          ← App Router: páginas y layouts
│   │   │   ├── components/   ← Componentes reutilizables
│   │   │   │   └── phases/   ← Un componente por fase de análisis
│   │   │   ├── lib/
│   │   │   │   └── api.ts    ← Capa de comunicación con el backend
│   │   │   └── types/        ← TypeScript types compartidos
│   │   └── public/
│   └── backend/              ← Proyecto FastAPI completo
│       ├── app/
│       │   ├── api/
│       │   │   └── routes/   ← Un archivo por dominio (upload, analysis, etc.)
│       │   ├── core/
│       │   │   └── config.py ← Configuración y variables de entorno
│       │   ├── models/       ← Modelos Pydantic
│       │   └── services/
│       │       ├── prompts/  ← Prompts de Gemini por fase
│       │       ├── ai_service.py
│       │       └── data_service.py
│       ├── main.py
│       └── requirements.txt
└── tests/
    ├── backend/
    └── frontend/
```

---

## Preguntas Clave Antes de Implementar

1. ¿En qué Milestone estamos? (ver `docs/plan.md`)
2. ¿Esta tarea está en el Milestone activo o es trabajo futuro?
3. ¿Estoy creando código en la carpeta correcta?
4. ¿Hay alguna dependencia nueva que deba justificar?
5. ¿Al terminar, debo actualizar `docs/plan.md`?
