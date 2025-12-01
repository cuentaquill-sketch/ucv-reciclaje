## 1. Architecture design

```mermaid
graph TD
    A[User Browser] --> B[React Frontend Application]
    B --> C[Supabase Auth SDK]
    C --> D[Supabase Auth Service]
    C --> E[Supabase Database]

    subgraph "Frontend Layer"
        B
    end

    subgraph "Service Layer (Provided by Supabase)"
        D
        E
    end
```

## 2. Technology Description

- Frontend: React@18 + tailwindcss@3 + vite
- Initialization Tool: vite-init
- Backend: Supabase (Auth + PostgreSQL)
- Authentication: Supabase Auth

## 3. Route definitions

| Route | Purpose |
|-------|---------|
| /login | Página de autenticación, formulario de login |
| /tabs | Página principal con navegación por tabs (protegida) |
| /profile | Página de perfil de usuario con opción de cerrar sesión |
| / | Redirección automática a /login o /tabs según estado de autenticación |

## 4. API definitions

### 4.1 Core API

**Autenticación con Supabase**
```javascript
// Login con email y contraseña
const { data, error } = await supabase.auth.signInWithPassword({
  email: 'usuario@ejemplo.com',
  password: 'contraseña123'
})

// Verificar estado de autenticación
const { data: { user } } = await supabase.auth.getUser()

// Cerrar sesión
const { error } = await supabase.auth.signOut()
```

### 4.2 Manejo de Sesión
```typescript
// Tipos de datos de usuario
interface User {
  id: string
  email: string
  user_metadata: {
    name?: string
    avatar_url?: string
  }
  created_at: string
  updated_at: string
}

// Estado de autenticación
interface AuthState {
  user: User | null
  loading: boolean
  error: string | null
}
```

## 5. Server architecture diagram

```mermaid
graph TD
    A[Client / Frontend] --> B[Supabase Auth Client]
    B --> C[Supabase Auth Service]
    C --> D[(PostgreSQL Database)]
    
    subgraph "Authentication Flow"
        B
        C
    end
    
    subgraph "Data Storage"
        D
    end
```

## 6. Data model

### 6.1 Data model definition

```mermaid
erDiagram
    USER ||--o{ SESSION : has
    
    USER {
        uuid id PK
        string email UK
        string encrypted_password
        jsonb user_metadata
        timestamp created_at
        timestamp updated_at
        timestamp last_sign_in_at
    }
    
    SESSION {
        uuid id PK
        uuid user_id FK
        string token
        timestamp created_at
        timestamp expires_at
        string ip_address
        string user_agent
    }
```

### 6.2 Data Definition Language

**Tabla de usuarios (usuarios)**
```sql
-- Tabla principal de usuarios (gestionada por Supabase Auth)
-- Los campos estándar de auth.users incluyen:
-- id, email, encrypted_password, email_confirmed_at, 
-- created_at, updated_at, last_sign_in_at

-- Políticas de seguridad RLS
-- Permitir lectura de datos propios
CREATE POLICY "Los usuarios pueden ver su propia información" 
ON auth.users FOR SELECT 
USING (auth.uid() = id);

-- Configuración de roles
GRANT SELECT ON auth.users TO authenticated;
```

**Tabla de perfiles (perfiles)**
```sql
-- Crear tabla de perfiles adicionales
CREATE TABLE public.perfiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    nombre VARCHAR(100),
    avatar_url TEXT,
    telefono VARCHAR(20),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Políticas de seguridad
CREATE POLICY "Los usuarios pueden ver su propio perfil" 
ON public.perfiles FOR SELECT 
USING (auth.uid() = id);

CREATE POLICY "Los usuarios pueden actualizar su propio perfil" 
ON public.perfiles FOR UPDATE 
USING (auth.uid() = id);

-- Permisos
GRANT ALL ON public.perfiles TO authenticated;
GRANT SELECT ON public.perfiles TO anon;
```

**Trigger para crear perfil automáticamente**
```sql
-- Función para crear perfil cuando se registra un usuario
CREATE OR REPLACE FUNCTION public.crear_perfil_usuario()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.perfiles (id, nombre)
    VALUES (NEW.id, NEW.email);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger que se ejecuta después del registro
CREATE TRIGGER trigger_crear_perfil_usuario
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.crear_perfil_usuario();
```