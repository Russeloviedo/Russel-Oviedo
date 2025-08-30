-- 🏗️ CONFIGURACIÓN DE BASE DE DATOS SUPABASE PARA GYM HUNTER
-- Ejecutar este script en el SQL Editor de Supabase

-- 🔐 HABILITAR EXTENSIONES NECESARIAS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 👥 TABLA DE USUARIOS (extendida desde auth.users)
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

-- 🏋️ TABLA DE RUTINAS DE EJERCICIO
CREATE TABLE IF NOT EXISTS public.workout_routines (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    difficulty TEXT CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
    estimated_duration INTEGER, -- en minutos
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 🏃 TABLA DE EJERCICIOS EN RUTINAS
CREATE TABLE IF NOT EXISTS public.routine_exercises (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    routine_id UUID REFERENCES public.workout_routines(id) ON DELETE CASCADE NOT NULL,
    exercise_name TEXT NOT NULL,
    sets INTEGER DEFAULT 3,
    reps INTEGER DEFAULT 10,
    weight DECIMAL(6,2), -- en kilogramos
    duration INTEGER, -- en segundos
    rest_time INTEGER DEFAULT 60, -- en segundos
    notes TEXT,
    order_index INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 📊 TABLA DE MEDICIONES CORPORALES
CREATE TABLE IF NOT EXISTS public.body_measurements (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    measurement_date DATE NOT NULL,
    weight DECIMAL(5,2), -- en kilogramos
    body_fat_percentage DECIMAL(4,2),
    muscle_mass DECIMAL(5,2), -- en kilogramos
    chest_circumference DECIMAL(5,2), -- en centímetros
    waist_circumference DECIMAL(5,2),
    hip_circumference DECIMAL(5,2),
    bicep_circumference DECIMAL(4,2),
    thigh_circumference DECIMAL(4,2),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    CONSTRAINT unique_user_date UNIQUE (user_id, measurement_date)
);

-- 🥗 TABLA DE DIARIO DE ALIMENTACIÓN
CREATE TABLE IF NOT EXISTS public.food_diary (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    date DATE NOT NULL,
    meal_type TEXT CHECK (meal_type IN ('breakfast', 'lunch', 'dinner', 'snack')),
    food_name TEXT NOT NULL,
    quantity DECIMAL(6,2),
    unit TEXT,
    calories INTEGER,
    protein DECIMAL(5,2), -- en gramos
    carbohydrates DECIMAL(5,2), -- en gramos
    fats DECIMAL(5,2), -- en gramos
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 🏢 TABLA DE GIMNASIOS
CREATE TABLE IF NOT EXISTS public.gyms (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name TEXT NOT NULL,
    address TEXT,
    city TEXT,
    phone TEXT,
    email TEXT,
    website TEXT,
    operating_hours JSONB, -- horarios de operación
    facilities TEXT[], -- array de instalaciones disponibles
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 👨‍💼 TABLA DE EMPLEADOS
CREATE TABLE IF NOT EXISTS public.employees (
    id UUID REFERENCES public.users(id) ON DELETE CASCADE PRIMARY KEY,
    employee_number TEXT UNIQUE NOT NULL,
    position TEXT NOT NULL,
    hire_date DATE NOT NULL,
    salary DECIMAL(10,2),
    gym_id UUID REFERENCES public.gyms(id) ON DELETE SET NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 📈 TABLA DE ESTADÍSTICAS SEMANALES
CREATE TABLE IF NOT EXISTS public.weekly_stats (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    week_start DATE NOT NULL,
    week_end DATE NOT NULL,
    workouts_completed INTEGER DEFAULT 0,
    total_workout_time INTEGER DEFAULT 0, -- en minutos
    calories_burned INTEGER DEFAULT 0,
    goals_achieved INTEGER DEFAULT 0,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    CONSTRAINT unique_user_week UNIQUE (user_id, week_start)
);

-- 🔔 TABLA DE NOTIFICACIONES
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT CHECK (type IN ('info', 'success', 'warning', 'error')),
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 🔒 POLÍTICAS DE SEGURIDAD (RLS - Row Level Security)

-- Habilitar RLS en todas las tablas
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workout_routines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.routine_exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.body_measurements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.food_diary ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gyms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weekly_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- 👤 POLÍTICAS PARA USUARIOS
CREATE POLICY "Users can view own profile" ON public.users
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.users
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles" ON public.users
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- 📅 POLÍTICAS PARA CITAS
CREATE POLICY "Users can view own appointments" ON public.appointments
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own appointments" ON public.appointments
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own appointments" ON public.appointments
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own appointments" ON public.appointments
    FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Trainers can view client appointments" ON public.appointments
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND role IN ('trainer', 'admin')
        )
    );

-- 🏋️ POLÍTICAS PARA RUTINAS
CREATE POLICY "Users can view own routines" ON public.workout_routines
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own routines" ON public.workout_routines
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own routines" ON public.workout_routines
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own routines" ON public.workout_routines
    FOR DELETE USING (auth.uid() = user_id);

-- 📊 POLÍTICAS PARA MEDICIONES
CREATE POLICY "Users can view own measurements" ON public.body_measurements
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own measurements" ON public.body_measurements
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own measurements" ON public.body_measurements
    FOR UPDATE USING (auth.uid() = user_id);

-- 🥗 POLÍTICAS PARA DIARIO DE ALIMENTACIÓN
CREATE POLICY "Users can view own food diary" ON public.food_diary
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own food entries" ON public.food_diary
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own food entries" ON public.food_diary
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own food entries" ON public.food_diary
    FOR DELETE USING (auth.uid() = user_id);

-- 🏢 POLÍTICAS PARA GIMNASIOS (lectura pública)
CREATE POLICY "Anyone can view gyms" ON public.gyms
    FOR SELECT USING (true);

-- 👨‍💼 POLÍTICAS PARA EMPLEADOS
CREATE POLICY "Users can view employees" ON public.employees
    FOR SELECT USING (true);

CREATE POLICY "Admins can manage employees" ON public.employees
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- 📈 POLÍTICAS PARA ESTADÍSTICAS
CREATE POLICY "Users can view own stats" ON public.weekly_stats
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own stats" ON public.weekly_stats
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own stats" ON public.weekly_stats
    FOR UPDATE USING (auth.uid() = user_id);

-- 🔔 POLÍTICAS PARA NOTIFICACIONES
CREATE POLICY "Users can view own notifications" ON public.notifications
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own notifications" ON public.notifications
    FOR UPDATE USING (auth.uid() = user_id);

-- 🔧 FUNCIONES DE UTILIDAD

-- Función para actualizar timestamp de updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers para actualizar updated_at automáticamente
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_appointments_updated_at BEFORE UPDATE ON public.appointments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_workout_routines_updated_at BEFORE UPDATE ON public.workout_routines
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_gyms_updated_at BEFORE UPDATE ON public.gyms
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_employees_updated_at BEFORE UPDATE ON public.employees
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Función para obtener estadísticas de usuario
CREATE OR REPLACE FUNCTION get_user_stats(user_uuid UUID)
RETURNS TABLE (
    total_appointments BIGINT,
    completed_workouts BIGINT,
    total_measurements BIGINT,
    current_weight DECIMAL(5,2)
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        COUNT(DISTINCT a.id)::BIGINT as total_appointments,
        COUNT(DISTINCT wr.id)::BIGINT as completed_workouts,
        COUNT(DISTINCT bm.id)::BIGINT as total_measurements,
        (SELECT weight FROM public.body_measurements 
         WHERE user_id = user_uuid 
         ORDER BY measurement_date DESC 
         LIMIT 1) as current_weight
    FROM public.users u
    LEFT JOIN public.appointments a ON u.id = a.user_id
    LEFT JOIN public.workout_routines wr ON u.id = wr.user_id
    LEFT JOIN public.body_measurements bm ON u.id = bm.user_id
    WHERE u.id = user_uuid
    GROUP BY u.id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 📊 VISTAS ÚTILES

-- Vista para citas con información del usuario
CREATE OR REPLACE VIEW appointments_with_user_info AS
SELECT 
    a.*,
    u.full_name as user_name,
    u.email as user_email,
    e.full_name as trainer_name
FROM public.appointments a
JOIN public.users u ON a.user_id = u.id
LEFT JOIN public.users e ON a.trainer_id = e.id;

-- Vista para estadísticas de gimnasio
CREATE OR REPLACE VIEW gym_stats AS
SELECT 
    g.name as gym_name,
    COUNT(DISTINCT e.id) as total_employees,
    COUNT(DISTINCT u.id) as total_users,
    COUNT(DISTINCT a.id) as total_appointments
FROM public.gyms g
LEFT JOIN public.employees e ON g.id = e.gym_id
LEFT JOIN public.users u ON e.id = u.id
LEFT JOIN public.appointments a ON u.id = a.user_id
GROUP BY g.id, g.name;

-- 🎯 DATOS DE EJEMPLO

-- Insertar gimnasio de ejemplo
INSERT INTO public.gyms (name, address, city, phone, email) 
VALUES ('Gym Hunter', 'Calle Principal 123', 'Ciudad', '+1234567890', 'info@gymhunter.com')
ON CONFLICT DO NOTHING;

-- 🔧 ÍNDICES PARA MEJORAR RENDIMIENTO

-- Índices para citas
CREATE INDEX IF NOT EXISTS idx_appointments_user_id ON public.appointments(user_id);
CREATE INDEX IF NOT EXISTS idx_appointments_date ON public.appointments(date);
CREATE INDEX IF NOT EXISTS idx_appointments_status ON public.appointments(status);
CREATE INDEX IF NOT EXISTS idx_appointments_user_date ON public.appointments(user_id, date);

-- Índices para usuarios
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON public.users(role);

-- Índices para mediciones
CREATE INDEX IF NOT EXISTS idx_body_measurements_user_date ON public.body_measurements(user_id, measurement_date);

-- Índices para rutinas
CREATE INDEX IF NOT EXISTS idx_workout_routines_user_id ON public.workout_routines(user_id);

-- Índices para diario de alimentación
CREATE INDEX IF NOT EXISTS idx_food_diary_user_date ON public.food_diary(user_id, date);

-- 📝 COMENTARIOS EN TABLAS Y COLUMNAS

COMMENT ON TABLE public.users IS 'Perfiles de usuario extendidos desde auth.users';
COMMENT ON TABLE public.appointments IS 'Citas y reservas de entrenamiento';
COMMENT ON TABLE public.workout_routines IS 'Rutinas de ejercicio personalizadas';
COMMENT ON TABLE public.body_measurements IS 'Mediciones corporales y progreso físico';
COMMENT ON TABLE public.food_diary IS 'Registro diario de alimentación';
COMMENT ON TABLE public.gyms IS 'Información de gimnasios y sucursales';
COMMENT ON TABLE public.employees IS 'Empleados y personal del gimnasio';
COMMENT ON TABLE public.weekly_stats IS 'Estadísticas semanales de progreso';
COMMENT ON TABLE public.notifications IS 'Notificaciones del sistema para usuarios';

-- ✅ VERIFICACIÓN FINAL
DO $$
BEGIN
    RAISE NOTICE '✅ Base de datos configurada exitosamente';
    RAISE NOTICE '📊 Tablas creadas: %', (
        SELECT COUNT(*) FROM information_schema.tables 
        WHERE table_schema = 'public' AND table_name IN (
            'users', 'appointments', 'workout_routines', 'routine_exercises',
            'body_measurements', 'food_diary', 'gyms', 'employees',
            'weekly_stats', 'notifications'
        )
    );
    RAISE NOTICE '🔒 Políticas de seguridad aplicadas';
    RAISE NOTICE '🔧 Funciones y triggers configurados';
    RAISE NOTICE '📈 Vistas e índices creados';
END $$;
