# AnalisisHub

Plataforma web guiada de análisis de datos con inteligencia artificial, pensada para usuarios no técnicos. El usuario sube un archivo (CSV/Excel) y la IA lo acompaña a través de las fases estándar de ciencia de datos —desde la contextualización hasta la evaluación de modelos— con visualizaciones interactivas y lenguaje accesible en cada paso.

**Propósito central:** democratizar el análisis de datos eliminando la barrera técnica.

## Stack Tecnológico

| Capa          | Tecnología                        |
|---------------|------------------------------------|
| Frontend      | Next.js 16 (App Router) + React 19 |
| Estilos       | TailwindCSS + shadcn/ui            |
| Backend       | Python + FastAPI                   |
| IA            | Google Gemini API                  |
| Data Science  | pandas + scikit-learn              |
| BD (futuro)   | PostgreSQL + Redis                 |
| Deploy        | Vercel (FE) + Railway/Render (BE)  |

## Arquitectura

```
Usuario → Next.js (UI) → FastAPI (Backend) → Gemini API (IA)
                                           → pandas/sklearn (Data)
```

## Flujo de análisis

0. **Carga** — sube CSV/Excel, detección automática de encoding/tipos.
1. **Contextualización** — Gemini describe el dataset y su dominio probable.
2. **Limpieza** — detección de nulos, duplicados y outliers con explicación en lenguaje simple.
3. **EDA** — estadísticas descriptivas y visualizaciones automáticas.
4. **Modelado** — sugerencia y entrenamiento de modelos con scikit-learn.
5. **Evaluación** — métricas interpretadas en lenguaje natural + reporte descargable.

## Requisitos previos

- Python 3.13+
- Node.js 20+
- Una API key de Google Gemini

## Instalación y ejecución

### Backend

```bash
cd src/backend
python -m venv .venv
.venv\Scripts\activate      # Windows
pip install -r requirements.txt
cp .env.example .env        # y completar GEMINI_API_KEY
uvicorn main:app --reload
```

### Frontend

```bash
cd src/frontend
npm install
cp .env.local.example .env.local
npm run dev
```

La app quedará disponible en `http://localhost:3000`, consumiendo el backend en `http://localhost:8000` (ajustar según config).

## Estado del proyecto

En desarrollo activo. Ver [docs/plan.md](docs/plan.md) para el roadmap detallado y el estado de cada milestone.

## Estructura del repositorio

```
src/
  backend/   # API FastAPI, servicios de IA y data science
  frontend/  # App Next.js
tests/
  backend/
  frontend/
docs/
  plan.md    # Plan maestro y roadmap
```

## Licencia

_(definir)_
