# 🔧 Solución de Problemas de Supabase - Tabla Appointments

## 🚨 Problema Identificado

El error en la consola indica que la columna `date` no existe en la tabla `appointments`:

```
Error: column appointments.date does not exist
```

## 🔍 Diagnóstico

### 1. Verificar la Estructura de la Tabla

Ve a tu proyecto de Supabase y ejecuta esta consulta SQL en el **SQL Editor**:

```sql
-- Verificar si la tabla appointments existe
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name = 'appointments';

-- Verificar la estructura de la tabla appointments
SELECT column_name, data_type, is_nullable
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'appointments'
ORDER BY ordinal_position;
```

### 2. Crear la Tabla Correctamente

Si la tabla no existe o tiene la estructura incorrecta, ejecuta este script completo:

```sql
-- 🏗️ CONFIGURACIÓN DE BASE DE DATOS SUPABASE PARA GYM HUNTER

-- 🔐 HABILITAR EXTENSIONES NECESARIAS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 📅 TABLA DE CITAS
CREATE TABLE IF NOT EXISTS public.appointments (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    trainer_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
    date DATE NOT NULL,
    time TIME NOT NULL,
    duration INTEGER DEFAULT 60, -- duración en minutos
    service TEXT NOT NULL DEFAULT 'Entrenamiento',
    notes TEXT,
    status TEXT DEFAULT 'confirmed' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed', 'no_show')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Índices para mejorar rendimiento
    CONSTRAINT unique_user_time_slot UNIQUE (user_id, date, time),
    CONSTRAINT valid_appointment_time CHECK (time >= '06:00' AND time <= '22:00')
);

-- 👥 TABLA DE USUARIOS (si no existe)
CREATE TABLE IF NOT EXISTS public.users (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT,
    phone TEXT,
    date_of_birth DATE,
    gender TEXT CHECK (gender IN ('male', 'female', 'other')),
    height DECIMAL(5,2), -- en centímetros
    weight DECIMAL(5,2), -- en kilogramos
    fitness_level TEXT CHECK (fitness_level IN ('beginner', 'intermediate', 'advanced')),
    goals TEXT[], -- array de objetivos
    medical_conditions TEXT,
    emergency_contact TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_active BOOLEAN DEFAULT true,
    role TEXT DEFAULT 'user' CHECK (role IN ('user', 'trainer', 'admin'))
);

-- 🔑 CREAR ÍNDICES
CREATE INDEX IF NOT EXISTS idx_appointments_user_id ON public.appointments(user_id);
CREATE INDEX IF NOT EXISTS idx_appointments_date ON public.appointments(date);
CREATE INDEX IF NOT EXISTS idx_appointments_status ON public.appointments(status);
CREATE INDEX IF NOT EXISTS idx_appointments_user_date ON public.appointments(user_id, date);

-- 🔐 CONFIGURAR PERMISOS RLS (Row Level Security)
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;

-- 📋 POLÍTICAS DE SEGURIDAD
-- Usuarios pueden ver sus propias citas
CREATE POLICY "Users can view own appointments" ON public.appointments
    FOR SELECT USING (auth.uid() = user_id);

-- Usuarios pueden crear sus propias citas
CREATE POLICY "Users can create own appointments" ON public.appointments
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Usuarios pueden actualizar sus propias citas
CREATE POLICY "Users can update own appointments" ON public.appointments
    FOR UPDATE USING (auth.uid() = user_id);

-- Usuarios pueden eliminar sus propias citas
CREATE POLICY "Users can delete own appointments" ON public.appointments
    FOR DELETE USING (auth.uid() = user_id);

-- Admins pueden ver todas las citas
CREATE POLICY "Admins can view all appointments" ON public.appointments
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE users.id = auth.uid() 
            AND users.role = 'admin'
        )
    );

-- Admins pueden gestionar todas las citas
CREATE POLICY "Admins can manage all appointments" ON public.appointments
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE users.id = auth.uid() 
            AND users.role = 'admin'
        )
    );
```

### 3. Verificar Permisos

Asegúrate de que las políticas RLS estén configuradas correctamente:

```sql
-- Verificar políticas existentes
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies 
WHERE tablename = 'appointments';
```

### 4. Probar la Tabla

Después de crear la tabla, ejecuta esta consulta de prueba:

```sql
-- Insertar una cita de prueba
INSERT INTO public.appointments (user_id, date, time, service, status)
VALUES (
    (SELECT id FROM auth.users LIMIT 1), -- o un UUID válido
    '2025-08-12',
    '09:00:00',
    'Entrenamiento',
    'confirmed'
);

-- Verificar que se insertó correctamente
SELECT * FROM public.appointments;
```

## 🧪 Pruebas en la Aplicación

### 1. Usar el Componente de Prueba

Ve a la ruta `/supabase-test` en tu aplicación y:

1. **Prueba la conexión** primero
2. **Prueba la tabla appointments** para diagnosticar problemas
3. Revisa los mensajes de error en la consola

### 2. Verificar en la Consola del Navegador

Abre las herramientas de desarrollador (F12) y revisa:

- **Console**: Para errores de JavaScript
- **Network**: Para ver las peticiones HTTP a Supabase
- **Application**: Para ver el almacenamiento local

## 🔧 Soluciones Comunes

### Problema: Tabla no existe
**Solución**: Ejecutar el script SQL completo en Supabase

### Problema: Permisos RLS
**Solución**: Verificar que las políticas estén habilitadas y configuradas

### Problema: Columnas faltantes
**Solución**: Recrear la tabla con la estructura correcta

### Problema: Error de autenticación
**Solución**: Verificar que el usuario esté autenticado en Supabase

## 📞 Obtener Ayuda

Si el problema persiste:

1. **Revisa los logs** en el dashboard de Supabase
2. **Verifica la configuración** de tu proyecto
3. **Comprueba las credenciales** en `supabaseConfig.js`
4. **Usa el componente de prueba** para diagnosticar

## ✅ Verificación Final

Después de aplicar las soluciones:

1. ✅ La tabla `appointments` existe
2. ✅ Tiene las columnas correctas (`id`, `user_id`, `date`, `time`, `status`)
3. ✅ Las políticas RLS están configuradas
4. ✅ La aplicación puede conectarse sin errores
5. ✅ Las funciones de citas funcionan correctamente
