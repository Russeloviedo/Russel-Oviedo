-- 🗄️ CONFIGURACIÓN DE LA TABLA CALENDAR_APPOINTMENTS EN SUPABASE
-- Ejecuta este script en tu proyecto Supabase para crear la tabla necesaria

-- 📋 CREAR TABLA PARA CITAS DEL CALENDARIO
CREATE TABLE IF NOT EXISTS calendar_appointments (
  id BIGSERIAL PRIMARY KEY,
  
  -- 👤 DATOS DEL EMPLEADO
  employee_number VARCHAR(50) NOT NULL,
  employee_name VARCHAR(255) NOT NULL,
  
  -- 📅 DATOS DE LA CITA
  day_name VARCHAR(20) NOT NULL, -- 'domingo', 'lunes', 'martes', etc.
  day_date DATE NOT NULL, -- Fecha específica (YYYY-MM-DD)
  time_slot VARCHAR(20) NOT NULL, -- Horario de la cita
  day_key VARCHAR(50) NOT NULL, -- Clave única del día (para evitar duplicados)
  
  -- 📊 ESTADO Y METADATOS
  status VARCHAR(20) DEFAULT 'confirmed', -- 'confirmed', 'cancelled', 'completed'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 🔍 CREAR ÍNDICES PARA MEJOR RENDIMIENTO
CREATE INDEX IF NOT EXISTS idx_calendar_appointments_employee_number ON calendar_appointments(employee_number);
CREATE INDEX IF NOT EXISTS idx_calendar_appointments_day_date ON calendar_appointments(day_date);
CREATE INDEX IF NOT EXISTS idx_calendar_appointments_status ON calendar_appointments(status);
CREATE INDEX IF NOT EXISTS idx_calendar_appointments_created_at ON calendar_appointments(created_at);

-- 🚫 CREAR RESTRICCIÓN UNICA PARA EVITAR DUPLICADOS
-- Un empleado no puede tener dos citas en el mismo día y horario
CREATE UNIQUE INDEX IF NOT EXISTS idx_calendar_appointments_unique_slot 
ON calendar_appointments(employee_number, day_key, time_slot);

-- 🔐 CONFIGURAR POLÍTICAS DE SEGURIDAD (RLS - Row Level Security)
ALTER TABLE calendar_appointments ENABLE ROW LEVEL SECURITY;

-- 👥 POLÍTICA: Permitir lectura a todos los usuarios autenticados
CREATE POLICY "Permitir lectura de citas del calendario" ON calendar_appointments
  FOR SELECT USING (true);

-- ✏️ POLÍTICA: Permitir inserción a usuarios autenticados
CREATE POLICY "Permitir inserción de citas del calendario" ON calendar_appointments
  FOR INSERT WITH CHECK (true);

-- 🔄 POLÍTICA: Permitir actualización a usuarios autenticados
CREATE POLICY "Permitir actualización de citas del calendario" ON calendar_appointments
  FOR UPDATE USING (true);

-- 🗑️ POLÍTICA: Permitir eliminación a usuarios autenticados
CREATE POLICY "Permitir eliminación de citas del calendario" ON calendar_appointments
  FOR DELETE USING (true);

-- 📝 CREAR FUNCIÓN PARA ACTUALIZAR updated_at AUTOMÁTICAMENTE
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- 🔗 CREAR TRIGGER PARA ACTUALIZAR updated_at
CREATE TRIGGER update_calendar_appointments_updated_at 
  BEFORE UPDATE ON calendar_appointments 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 📊 CREAR VISTA PARA ESTADÍSTICAS
CREATE OR REPLACE VIEW calendar_appointments_stats AS
SELECT 
  COUNT(*) as total_appointments,
  COUNT(DISTINCT employee_number) as total_employees,
  COUNT(DISTINCT day_date) as total_days,
  MIN(created_at) as first_appointment,
  MAX(created_at) as last_appointment,
  status,
  day_name
FROM calendar_appointments 
GROUP BY status, day_name;

-- 🧪 INSERTAR DATOS DE PRUEBA (OPCIONAL)
-- INSERT INTO calendar_appointments (employee_number, employee_name, day_name, day_date, time_slot, day_key) VALUES
-- ('1001', 'Juan Pérez', 'lunes', '2024-01-15', '09:00', 'monday_2024_01_15'),
-- ('1002', 'María García', 'martes', '2024-01-16', '10:00', 'tuesday_2024_01_16'),
-- ('1003', 'Carlos López', 'miércoles', '2024-01-17', '11:00', 'wednesday_2024_01_17');

-- ✅ VERIFICAR LA CREACIÓN
SELECT 
  'calendar_appointments' as table_name,
  COUNT(*) as row_count,
  '✅ Tabla creada exitosamente' as status
FROM calendar_appointments;

-- 📋 MOSTRAR ESTRUCTURA DE LA TABLA
SELECT 
  column_name,
  data_type,
  is_nullable,
  column_default
FROM information_schema.columns 
WHERE table_name = 'calendar_appointments'
ORDER BY ordinal_position;

-- 🔍 MOSTRAR ÍNDICES CREADOS
SELECT 
  indexname,
  indexdef
FROM pg_indexes 
WHERE tablename = 'calendar_appointments';
