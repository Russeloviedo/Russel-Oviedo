# 🗓️ Configuración del Calendario de Citas con Supabase

## 📋 Descripción General

Este documento explica cómo configurar y usar el sistema de calendario de citas que conecta la aplicación con la base de datos Supabase, reemplazando el almacenamiento local anterior.

## 🚀 Configuración Inicial

### 1. Ejecutar el Script SQL

Antes de usar el calendario, debes ejecutar el script `supabase-calendar-setup.sql` en tu proyecto Supabase:

1. Ve a tu proyecto Supabase
2. Navega a **SQL Editor**
3. Copia y pega el contenido de `supabase-calendar-setup.sql`
4. Ejecuta el script

Este script creará:
- Tabla `calendar_appointments`
- Índices para optimización
- Políticas de seguridad (RLS)
- Triggers para timestamps automáticos
- Vista para estadísticas

### 2. Verificar Configuración

Asegúrate de que tu archivo `src/config/supabaseConfig.js` tenga las credenciales correctas:

```javascript
export const SUPABASE_URL = 'tu_url_de_supabase';
export const SUPABASE_ANON_KEY = 'tu_clave_anonima';
```

## 🔧 Componentes del Sistema

### CalendarAppointmentService

El servicio principal que maneja todas las operaciones del calendario:

- **`createCalendarAppointment(appointment)`**: Crea una nueva cita
- **`getAllCalendarAppointments()`**: Obtiene todas las citas
- **`isCalendarSlotAvailable(date, time)`**: Verifica disponibilidad
- **`subscribeToCalendarAppointments(callback)`**: Suscripción en tiempo real
- **`updateCalendarAppointment(id, updates)`**: Actualiza una cita
- **`deleteCalendarAppointment(id)`**: Elimina una cita

### AppointmentScheduler

Componente actualizado que usa el nuevo servicio del calendario:

- Genera días y horarios disponibles
- Verifica conflictos de empleados
- Crea citas en Supabase
- Suscripción en tiempo real a cambios

### CalendarConnectionTest

Componente de diagnóstico para probar la conexión:

- Verifica la existencia de la tabla
- Prueba operaciones CRUD
- Muestra resultados en tiempo real

## 📱 Uso de la Aplicación

### 1. Acceder a la Prueba del Calendario

1. Inicia sesión en la aplicación
2. Navega a **Prueba Calendario** en el menú inferior
3. Ejecuta las pruebas para verificar la conexión

### 2. Agendar Citas

1. Ve a **Agendar Cita** desde el menú principal
2. Completa los datos del empleado
3. Selecciona días y horarios disponibles
4. Confirma las citas

### 3. Ver Mis Citas

1. Navega a **Mis Citas** para ver tus citas programadas
2. Las citas se actualizan en tiempo real
3. Puedes cancelar o modificar citas existentes

## 🗄️ Estructura de la Base de Datos

### Tabla `calendar_appointments`

```sql
CREATE TABLE calendar_appointments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_number VARCHAR(50) NOT NULL,
  employee_name VARCHAR(255) NOT NULL,
  day_name VARCHAR(20) NOT NULL,
  day_date DATE NOT NULL,
  time_slot VARCHAR(20) NOT NULL,
  day_key VARCHAR(100) UNIQUE NOT NULL,
  status VARCHAR(20) DEFAULT 'confirmed',
  service VARCHAR(100) DEFAULT 'Entrenamiento',
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Campos Importantes

- **`day_key`**: Combinación única de `employee_number`, `day_date` y `time_slot`
- **`status`**: Estado de la cita (`confirmed`, `cancelled`, `completed`)
- **`day_date`**: Fecha en formato DATE (YYYY-MM-DD)
- **`time_slot`**: Horario en formato string (ej: "9:00 AM")

## 🔒 Seguridad y Permisos

### Políticas RLS (Row Level Security)

- **SELECT**: Usuarios pueden ver solo sus propias citas
- **INSERT**: Usuarios pueden crear citas para sí mismos
- **UPDATE**: Usuarios pueden modificar solo sus citas
- **DELETE**: Usuarios pueden eliminar solo sus citas

### Límites de Seguridad

- Máximo 35 personas por horario
- No se permiten citas duplicadas para el mismo empleado
- Validación de datos en el frontend y backend

## 🧪 Pruebas y Diagnóstico

### Prueba de Conexión

Ejecuta la **Prueba de Conexión** para verificar:

1. ✅ Existencia de la tabla
2. ✅ Estructura correcta
3. ✅ Permisos de acceso
4. ✅ Operaciones CRUD básicas

### Prueba Completa

La **Prueba Completa** ejecuta todas las operaciones:

1. 🔍 Verificación de conexión
2. ➕ Creación de cita de prueba
3. 📖 Obtención de todas las citas
4. 📊 Resumen del estado del sistema

## 🚨 Solución de Problemas

### Error: "Table does not exist"

**Solución**: Ejecuta el script SQL en Supabase

### Error: "Permission denied"

**Solución**: Verifica las políticas RLS y la autenticación

### Error: "Invalid data format"

**Solución**: Verifica que los datos cumplan el esquema de la tabla

### Citas no se actualizan en tiempo real

**Solución**: Verifica la suscripción a cambios de Supabase

## 📈 Monitoreo y Estadísticas

### Vista `calendar_appointments_stats`

```sql
CREATE VIEW calendar_appointments_stats AS
SELECT 
  day_date,
  time_slot,
  COUNT(*) as total_appointments,
  COUNT(CASE WHEN status = 'confirmed' THEN 1 END) as confirmed_appointments,
  COUNT(CASE WHEN status = 'cancelled' THEN 1 END) as cancelled_appointments
FROM calendar_appointments
GROUP BY day_date, time_slot
ORDER BY day_date, time_slot;
```

### Métricas Disponibles

- Total de citas por día y horario
- Citas confirmadas vs canceladas
- Tendencias de uso
- Capacidad de horarios

## 🔄 Migración desde localStorage

### Datos Anteriores

El sistema anterior usaba `localStorage` con esta estructura:

```javascript
{
  date: "2025-01-20",
  time: "9:00 AM",
  employeeNumber: "EMP001",
  employeeName: "Juan Pérez"
}
```

### Nueva Estructura

La nueva estructura en Supabase:

```javascript
{
  day_date: "2025-01-20",
  time_slot: "9:00 AM",
  employee_number: "EMP001",
  employee_name: "Juan Pérez",
  day_name: "lunes",
  status: "confirmed"
}
```

## 🎯 Próximos Pasos

### Funcionalidades Planificadas

1. **Notificaciones**: Recordatorios de citas
2. **Calendario Visual**: Vista de calendario interactiva
3. **Reportes**: Estadísticas avanzadas de uso
4. **Integración**: Conectar con otros sistemas
5. **Móvil**: Aplicación móvil nativa

### Mejoras Técnicas

1. **Caché**: Implementar caché local para mejor rendimiento
2. **Offline**: Sincronización cuando no hay conexión
3. **Backup**: Sistema de respaldo automático
4. **Logs**: Registro detallado de operaciones

## 📞 Soporte

Si encuentras problemas:

1. Revisa la consola del navegador
2. Ejecuta las pruebas de diagnóstico
3. Verifica la configuración de Supabase
4. Consulta los logs de la aplicación

---

**Versión**: 1.0.0  
**Última Actualización**: Enero 2025  
**Mantenido por**: Equipo de Desarrollo GymHunter
