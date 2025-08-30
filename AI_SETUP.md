# Configuración de IA para GymHunter

## 🚀 Nuevo Asistente de IA

Se ha agregado un nuevo botón de **IA Assistant** junto al botón de Russelo. Este asistente puede conectarse a diferentes APIs de IA reales.

## 📍 Ubicación del Botón

- **Russelo**: Esquina inferior izquierda (azul)
- **IA Assistant**: Esquina inferior derecha (naranja)

## 🔧 Configuración de APIs

### 1. Crear archivo .env
Crea un archivo `.env` en la raíz del proyecto con las siguientes variables:

```env
# OpenAI GPT
REACT_APP_OPENAI_API_KEY=tu_clave_de_openai_aqui

# Google Gemini
REACT_APP_GEMINI_API_KEY=tu_clave_de_gemini_aqui

# Anthropic Claude
REACT_APP_CLAUDE_API_KEY=tu_clave_de_claude_aqui

# Hugging Face
REACT_APP_HUGGINGFACE_API_KEY=tu_clave_de_huggingface_aqui
```

### 2. Obtener Claves de API

#### OpenAI GPT
1. Ve a [OpenAI Platform](https://platform.openai.com/)
2. Crea una cuenta o inicia sesión
3. Ve a "API Keys" y genera una nueva clave
4. Copia la clave al archivo `.env`

#### Google Gemini
1. Ve a [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Inicia sesión con tu cuenta de Google
3. Crea una nueva API key
4. Copia la clave al archivo `.env`

#### Ollama (Local - Gratis)
1. Instala Ollama desde [ollama.ai](https://ollama.ai/)
2. Ejecuta: `ollama run llama2`
3. No necesitas clave de API, funciona localmente

### 3. Cambiar Proveedor de IA

En `src/components/AIAssistant.js`, línea 25, puedes cambiar el proveedor:

```javascript
// Cambiar 'openai' por:
// 'gemini' - Google Gemini
// 'ollama' - Ollama local
// 'claude' - Anthropic Claude
const response = await callAIAPI(input, 'openai');
```

## 🎨 Características del Asistente

- **Misma estética** que Russelo
- **Color naranja** para diferenciarlo
- **Icono de robot** 🤖
- **Animaciones** de burbujas
- **Respuestas en tiempo real**
- **Manejo de errores** elegante

## 🔄 APIs Soportadas

1. **OpenAI GPT** - Más popular, respuestas de alta calidad
2. **Google Gemini** - Gratis hasta cierto límite, muy bueno
3. **Ollama** - Local, gratis, privado
4. **Anthropic Claude** - Muy avanzado, requiere cuenta
5. **Hugging Face** - Modelos open source

## 🚀 Uso Rápido

1. **Sin configuración**: Funciona con respuestas simuladas
2. **Con Ollama**: Instala Ollama y ejecuta `ollama run llama2`
3. **Con APIs**: Configura las claves en `.env`

## 💡 Ejemplos de Preguntas

- "¿Cómo puedo mejorar mi rutina de ejercicios?"
- "Dame consejos de nutrición para ganar masa muscular"
- "¿Cuál es la mejor forma de hacer sentadillas?"
- "Necesito motivación para hacer ejercicio"

## 🔒 Seguridad

- Las claves de API se almacenan en variables de entorno
- No se envían al cliente
- Ollama funciona completamente local
- Puedes usar respuestas simuladas sin configurar nada

## 🎯 Próximos Pasos

1. Configura al menos una API
2. Prueba diferentes proveedores
3. Personaliza las respuestas según tus necesidades
4. Agrega más funcionalidades específicas para fitness 