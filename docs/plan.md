# AnalisisHub — Plan Maestro del Proyecto

> Este archivo es la memoria principal del proyecto. Se actualiza en cada fase completada.
> Última actualización: 2026-05-11

---

## Visión del Proyecto

**AnalisisHub** es una plataforma web guiada de análisis de datos con inteligencia artificial, diseñada para usuarios no técnicos. El usuario sube un archivo (CSV/Excel) y la IA lo acompaña a través de las fases estándar de ciencia de datos: desde la contextualización hasta la evaluación de modelos, con visualizaciones interactivas y lenguaje accesible en cada paso.

**Propósito central:** democratizar el análisis de datos eliminando la barrera técnica.

---

## Stack Tecnológico

| Capa        | Tecnología              | Razón                                              |
|-------------|-------------------------|----------------------------------------------------|
| Frontend    | Next.js 14 (App Router) | SSR, rutas modernas, ecosistema React              |
| Estilos     | TailwindCSS + shadcn/ui | Diseño rápido, consistente y accesible             |
| Backend     | Python + FastAPI        | Alto rendimiento, tipado, async nativo             |
| IA          | Google Gemini API       | Análisis contextual, generación de insights        |
| Data Science| pandas + scikit-learn   | Limpieza, EDA y modelado estándar                  |
| BD (futuro) | PostgreSQL + Redis       | Persistencia de sesiones y caché de análisis       |
| Auth (futuro)| Clerk o NextAuth       | Autenticación de usuarios                          |
| Deploy      | Vercel (FE) + Railway/Render (BE) | Escalabilidad sin fricción              |

---

## Arquitectura General

```
Usuario → Next.js (UI) → FastAPI (Backend) → Gemini API (IA)
                                           → pandas/sklearn (Data)
                                           → PostgreSQL (Persistencia)
```

El backend actúa como orquestador: recibe el archivo, genera el contexto del dataset, invoca Gemini para insights, ejecuta operaciones de datos y devuelve resultados estructurados al frontend.

---

## Fases del Análisis (Flujo de Usuario)

Cada fase es un paso guiado con explicación en lenguaje natural, acciones recomendadas y visualizaciones.

### Fase 0 — Carga
- El usuario sube CSV o Excel.
- El backend detecta encoding, separador, tipos de columnas.
- Se genera un resumen automático del dataset.

### Fase 1 — Contextualización
- Gemini analiza las columnas y genera una descripción del dataset.
- Identifica el dominio probable (ventas, salud, finanzas, etc.).
- Sugiere preguntas que se podrían responder con estos datos.

### Fase 2 — Limpieza
- Detección de nulos, duplicados, outliers y tipos incorrectos.
- La IA explica cada problema encontrado en lenguaje simple.
- El usuario aprueba o descarta cada corrección sugerida.

### Fase 3 — EDA (Análisis Exploratorio)
- Estadísticas descriptivas automatizadas.
- Visualizaciones: distribuciones, correlaciones, comparaciones.
- Gemini genera un resumen narrativo de los patrones encontrados.

### Fase 4 — Modelado
- La IA sugiere modelos según el tipo de problema detectado.
- El usuario selecciona el modelo con una explicación simple de cada opción.
- Entrenamiento en el backend con scikit-learn.

### Fase 5 — Evaluación
- Métricas interpretadas en lenguaje natural.
- Visualizaciones de resultados (confusion matrix, feature importance, etc.).
- Reporte final descargable.

---

## Roadmap

### Milestone 1 — Fundación (Semana 1-2)
- [x] Estructura del proyecto creada
- [x] Backend FastAPI con endpoint de carga de archivos (`POST /api/v1/upload/analyze`)
- [x] Parsing de CSV/Excel con pandas (detección automática de separador y encoding)
- [x] Frontend Next.js con página de carga de archivos (drag & drop)
- [x] Conexión frontend ↔ backend funcionando (`src/frontend/src/lib/api.ts`)

### Milestone 2 — Core IA (Semana 3-4)
- [x] Integración con Gemini API (`gemini-1.5-flash` con JSON mode)
- [x] Fase 0: Contextualización automática completa
- [ ] Fase 2: Detección y sugerencia de limpieza (Fase 2 del flujo)
- [ ] UI de fases navegables con estado persistido

### Milestone 3 — EDA y Visualizaciones (Semana 5-6)
- [ ] Fase 3: EDA con gráficas (Recharts en frontend)
- [ ] Narrativa automática generada por IA
- [ ] Guardado de estado de sesión

### Milestone 4 — Modelado y Evaluación (Semana 7-8)
- [ ] Fase 4: Sugerencia y entrenamiento de modelos
- [ ] Fase 5: Evaluación con métricas visuales
- [ ] Reporte PDF descargable

### Milestone 5 — Producción (Semana 9-10)
- [ ] Autenticación de usuarios
- [ ] Historial de análisis
- [ ] Deploy en Vercel + Railway
- [ ] Dominio propio

---

## Estado Actual

**Fase activa:** Milestone 2 — Core IA
**Último paso completado:** Fase 0 completa (upload → pandas → Gemini → UI de resultados)
**Próximo paso:** Fase 2 — Limpieza guiada (detección de nulos, duplicados, outliers + sugerencias IA)

---

## Decisiones Técnicas Importantes

| Decisión | Alternativa descartada | Razón |
|----------|------------------------|-------|
| Next.js App Router | Pages Router | Layouts anidados, mejor para flujo de fases |
| FastAPI | Django / Node.js | Async nativo, tipado, perfecto para IA + datos |
| Gemini API | OpenAI GPT-4 | Cuota generosa, multimodal, buena integración Python |
| shadcn/ui | Material UI / Ant Design | Sin lock-in, componentes copy-paste, Tailwind nativo |
| Sesiones en memoria (inicio) | BD desde el inicio | Simplicidad en MVP, migrar a PostgreSQL en Milestone 5 |

---

## Notas Técnicas

- Los archivos subidos se procesan **en memoria** (no se guardan en disco en el MVP). Para archivos grandes (>50MB) se añadirá streaming en Milestone 3.
- La comunicación frontend-backend usa **JSON**. Los datos de gráficas se serializan como arrays de objetos.
- Gemini recibe un **resumen del dataset** (no el dataset completo) para ahorrar tokens y mantener privacidad.
- Las variables de entorno sensibles (API keys) nunca se hardcodean. Usar `.env.local` (frontend) y `.env` (backend).
- El backend expone siempre versión en la ruta: `/api/v1/...`

---

## Tareas Futuras (Backlog)

- Soporte para múltiples idiomas (i18n)
- Modo colaborativo (compartir análisis con link)
- Integración con Google Sheets / Notion
- Plugin de exportación a Jupyter Notebook
- Fine-tuning del prompt de Gemini por dominio
- Modo oscuro
- Límites de uso por usuario (rate limiting)

---

## Convenciones del Proyecto

- **Commits:** `feat:`, `fix:`, `docs:`, `refactor:`, `test:` (Conventional Commits)
- **Ramas:** `main` (producción), `dev` (desarrollo), `feat/nombre-feature`
- **Idioma del código:** inglés (variables, funciones, comentarios)
- **Idioma de la UI:** español (idioma del usuario objetivo)
- **Variables de entorno:** siempre en SCREAMING_SNAKE_CASE
