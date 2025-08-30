# 🚀 CONFIGURACIÓN COMPLETA DE SUPABASE

## 📋 PASOS PARA CONFIGURAR SUPABASE

### 1. 🔑 OBTENER CREDENCIALES
1. Ve a [Supabase Dashboard](https://supabase.com/dashboard)
2. Selecciona tu proyecto o crea uno nuevo
3. Ve a **Settings** → **API**
4. Copia la **Project URL** y **anon public** key

### 2. ⚙️ CONFIGURAR CREDENCIALES EN LA APP
1. Abre `src/config/supabaseConfig.js`
2. Reemplaza los valores con tus credenciales reales:
   ```javascript
   export const supabaseConfig = {
     url: 'TU_URL_REAL_AQUI',
     anonKey: 'TU_ANON_KEY_REAL_AQUI',
     // ... resto de la configuración
   };
   ```

### 3. 🗄️ CREAR LA TABLA DEL CALENDARIO
1. En Supabase Dashboard, ve a **SQL Editor**
2. Copia y pega el contenido completo de `supabase-calendar-setup.sql`
3. Ejecuta el script completo
4. Verifica que la tabla se haya creado en **Table Editor**

### 4. 🔐 CONFIGURAR AUTENTICACIÓN (OPCIONAL)
1. Ve a **Authentication** → **Providers**
2. Habilita los proveedores que necesites (Google, Email, etc.)
3. Configura las URLs de redirección

### 5. 🧪 PROBAR LA CONEXIÓN
1. Ejecuta tu aplicación
2. Ve al componente `SupabaseTest` (ruta: `/supabase-test`)
3. Ejecuta las pruebas paso a paso:
   - **Prueba de Conexión** - Verifica conexión básica
   - **Prueba de Tabla Appointments** - Verifica tabla de citas
   - **Prueba de Tabla Calendar** - Verifica tabla del calendario

## 🚨 PROBLEMAS COMUNES Y SOLUCIONES

### ❌ Error 404 - Recurso no encontrado
**Causa:** La tabla `calendar_appointments` no existe
**Solución:** Ejecuta el script SQL `supabase-calendar-setup.sql`

### ❌ Error de conexión
**Causa:** Credenciales incorrectas o proyecto no accesible
**Solución:** 
1. Verifica las credenciales en `supabaseConfig.js`
2. Asegúrate de que el proyecto esté activo
3. Verifica que no haya restricciones de IP

### ❌ Error de permisos
**Causa:** RLS (Row Level Security) mal configurado
**Solución:** 
1. Ve a **Authentication** → **Policies**
2. Verifica que las políticas permitan acceso a `calendar_appointments`
3. Si es necesario, deshabilita RLS temporalmente para pruebas

## 📊 VERIFICAR LA CONFIGURACIÓN

### ✅ Indicadores de éxito:
- ✅ Conexión exitosa en las pruebas
- ✅ Tabla `calendar_appointments` existe y es accesible
- ✅ No hay errores 404 en la consola
- ✅ Las funciones del calendario funcionan correctamente

### ❌ Indicadores de problema:
- ❌ Errores 404 en la consola
- ❌ "Estado de Supabase: undefined"
- ❌ Errores de conexión en las pruebas
- ❌ Tabla no encontrada

## 🔧 ARCHIVOS IMPORTANTES

- `src/config/supabaseConfig.js` - Configuración principal
- `src/lib/supabase.js` - Cliente de Supabase
- `src/services/calendarAppointmentService.js` - Servicios del calendario
- `supabase-calendar-setup.sql` - Script para crear la tabla
- `src/components/SupabaseTest.js` - Componente de pruebas

## 📞 SOPORTE

Si sigues teniendo problemas:

1. **Revisa la consola del navegador** para errores específicos
2. **Verifica las credenciales** en Supabase Dashboard
3. **Ejecuta las pruebas** en el componente SupabaseTest
4. **Revisa los logs** de Supabase en tiempo real
5. **Verifica la conectividad** de red y firewall

## 🎯 PRÓXIMOS PASOS

Una vez que la conexión esté funcionando:

1. Configura la autenticación de usuarios
2. Crea políticas de seguridad personalizadas
3. Configura webhooks para sincronización
4. Implementa backup automático de datos
5. Configura monitoreo y alertas
