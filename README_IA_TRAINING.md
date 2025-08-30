# 🤖 Guía para Entrenar Russelo 2.0

## 📋 **Resumen**

Russelo 2.0 es tu asistente de IA personalizado para el Gimnasio Hunter. Ya está configurado con respuestas específicas para las preguntas más comunes.

## 🎯 **Cómo Personalizar las Respuestas**

### 1️⃣ **Editar Respuestas Existentes**

Abre el archivo `src/config/aiResponses.js` y modifica las respuestas:

```javascript
// Ejemplo: Cambiar horarios
HORARIOS: {
  'horario': 'Lunes a Sábado de 6:00 AM a 10:00 PM. Domingo cerrado.',
  // Cambia a:
  'horario': 'Lunes a Viernes de 5:00 AM a 11:00 PM. Sábados de 6:00 AM a 10:00 PM. Domingo cerrado.',
}
```

### 2️⃣ **Agregar Nuevas Respuestas**

```javascript
// Agregar nueva categoría
NUEVA_CATEGORIA: {
  'palabra_clave': 'Respuesta específica para esta palabra clave.',
  'otra_palabra': 'Otra respuesta personalizada.',
}
```

### 3️⃣ **Eliminar Respuestas**

```javascript
// Eliminar una respuesta específica
delete AI_RESPONSES.CATEGORIA['palabra_clave'];
```

## 📚 **Categorías Disponibles**

### 🏋️ **HORARIOS**
- `horario`, `horarios`, `cuando abren`, `cuando cierran`

### 📅 **CITAS**
- `agendar`, `cita`, `citas`, `como agendo`, `ver citas`

### 💊 **SUPLEMENTOS**
- `suplementos`, `proteina`, `vitaminas`, `creatina`, `aminoacidos`

### 💪 **RUTINAS**
- `rutina`, `rutinas`, `ejercicios`, `entrenamiento`

### 👨‍🏫 **ENTRENADORES**
- `entrenador`, `entrenadores`, `personal trainer`

### 🥗 **NUTRICION**
- `nutriologo`, `nutricion`, `dieta`, `alimentacion`

### 🔧 **TECNICOS**
- `error`, `problema`, `no funciona`, `bug`

### 💰 **PRECIOS**
- `precio`, `precios`, `costo`, `cuanto cuesta`

### 📏 **MEDIDAS**
- `medidas`, `peso`, `progreso`, `pesarme`

### 🔒 **SEGURIDAD**
- `epp`, `seguridad`, `equipo`, `limpiar`

### 🎵 **CLASES**
- `clases`, `clase`, `grupo`, `yoga`, `spinning`

### 👋 **GENERAL**
- `hola`, `ayuda`, `gracias`, `adios`

## 🚀 **Cómo Funciona**

1. **Respuestas Predefinidas**: Si el usuario pregunta algo que coincide con una palabra clave, Russelo responde inmediatamente con la respuesta predefinida.

2. **IA Inteligente**: Si no hay respuesta predefinida, Russelo usa la IA (OpenAI, Gemini, etc.) para generar una respuesta.

3. **Prompt Personalizado**: El prompt del sistema incluye información específica del gimnasio para respuestas más precisas.

## ⚙️ **Configuración de APIs**

### OpenAI (Recomendado)
```bash
# En tu archivo .env
REACT_APP_OPENAI_API_KEY=tu_api_key_aqui
```

### Google Gemini
```bash
REACT_APP_GEMINI_API_KEY=tu_api_key_aqui
```

### Ollama (Local)
```bash
# Instalar Ollama y ejecutar localmente
# No requiere API key
```

## 📝 **Ejemplos de Personalización**

### Agregar Nueva Respuesta
```javascript
// En src/config/aiResponses.js
SUPLEMENTOS: {
  // ... respuestas existentes
  'whey': 'Proteína Whey disponible en la sección "Suplementos".',
  'caseina': 'Caseína disponible en la sección "Suplementos".',
}
```

### Cambiar Horarios
```javascript
HORARIOS: {
  'horario': 'Lunes a Viernes de 5:00 AM a 11:00 PM. Sábados de 6:00 AM a 10:00 PM. Domingo cerrado.',
  'cuando abren': 'Lunes a Viernes de 5:00 AM a 11:00 PM. Sábados de 6:00 AM a 10:00 PM. Domingo cerrado.',
}
```

### Agregar Nueva Categoría
```javascript
PROMOCIONES: {
  'descuento': 'Descuento del 20% para empleados en suplementos.',
  'oferta': 'Ofertas especiales en recepción.',
  'promocion': 'Consulta promociones actuales en recepción.',
}
```

## 🔄 **Actualizar la IA**

1. **Edita** `src/config/aiResponses.js`
2. **Guarda** el archivo
3. **Reinicia** la aplicación
4. **Prueba** las nuevas respuestas

## 📊 **Monitoreo**

- Las estadísticas de uso de la IA se registran en localStorage
- Puedes ver cuántas veces se usa Russelo en las estadísticas globales
- Las respuestas predefinidas son más rápidas que las de IA

## 🎯 **Consejos**

1. **Mantén respuestas cortas** (máximo 2-3 oraciones)
2. **Usa palabras clave específicas** del gimnasio
3. **Actualiza regularmente** según las necesidades
4. **Prueba las respuestas** antes de desplegar
5. **Documenta cambios** importantes

## 🆘 **Soporte**

Si tienes problemas:
1. Revisa la consola del navegador
2. Verifica las API keys
3. Reinicia la aplicación
4. Contacta soporte técnico

---

**¡Russelo 2.0 está listo para ayudar a tus usuarios!** 🚀 