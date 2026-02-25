# PopiLoo — Django + React

Proyecto base con backend Django REST Framework y frontend React + Vite totalmente separados.

---

## Estructura

```
PopiLoo/
├── backend/   # Django API REST (puerto 8000)
└── frontend/  # React + Vite SPA (puerto 5173)
```

---

## Backend (Django)

### 1. Crear entorno virtual e instalar dependencias

```bash
cd backend
python -m venv .venv
# Windows
.venv\Scripts\activate
# Linux/macOS
source .venv/bin/activate

pip install -r requirements.txt
```

### 2. Configurar variables de entorno

```bash
cp .env.example .env
# Editar .env con tus credenciales de PostgreSQL
```

### 3. Crear la base de datos en PostgreSQL

```sql
CREATE DATABASE popiloo_db;
```

### 4. Migraciones y servidor

```bash
python manage.py migrate
python manage.py runserver
```

API disponible en: `http://localhost:8000/api/tasks/`

---

## Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
```

App disponible en: `http://localhost:5173`

> El proxy de Vite redirige `/api/*` → `http://localhost:8000` automáticamente. No se necesita configuración de CORS adicional en desarrollo.

---

## Endpoints del API

| Método | URL               | Descripción          |
|--------|-------------------|----------------------|
| GET    | /api/tasks/       | Listar tareas        |
| POST   | /api/tasks/       | Crear tarea          |
| GET    | /api/tasks/:id/   | Obtener tarea        |
| PUT    | /api/tasks/:id/   | Actualizar tarea     |
| DELETE | /api/tasks/:id/   | Eliminar tarea       |

---

## Cómo agregar una nueva feature

1. **Modelo**: `backend/api/models.py`
2. **Serializer**: `backend/api/serializers.py`
3. **View**: `backend/api/views.py`
4. **URL**: `backend/api/urls.py`
5. **API helper**: `frontend/src/api/<nombre>.js`
6. **Componentes/Páginas**: `frontend/src/pages/` y `frontend/src/components/`
7. **Ruta React**: `frontend/src/App.jsx`
