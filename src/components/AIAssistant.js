import React, { useState, useEffect } from 'react';
import { callAIAPI } from '../services/aiService';
import speechService from '../services/speechService';

const AIAssistant = ({ 
  isVisible = true, 
  position = 'fixed', 
  className = '', 
  isDarkMode = false 
}) => {
  console.log('🎤 AIAssistant - Componente renderizado');
  console.log('🎤 AIAssistant - isVisible:', isVisible);
  console.log('🎤 AIAssistant - isDarkMode:', isDarkMode);
  
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    { sender: 'bot', text: '¡Hola! Soy Russelo 2.0, tu asistente de IA especializado en fitness y nutrición. ¿En qué puedo ayudarte hoy?' }
  ]);
  const [loading, setLoading] = useState(false);
  const [speechEnabled, setSpeechEnabled] = useState(true);
  const [speechRate, setSpeechRate] = useState(0.9);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [availableVoices, setAvailableVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState(null);

  // Debug: Monitorear cambios en el estado open
  useEffect(() => {
    console.log('Russelo 2.0 modal state:', open);
  }, [open]);

  // Cargar voces disponibles
  useEffect(() => {
    const loadVoices = () => {
      try {
        console.log('🔊 Cargando voces disponibles...');
        const voices = speechService.getVoices();
        const femaleVoices = speechService.getFemaleVoices();
        const spanishVoices = speechService.getSpanishVoices();
        
        console.log('📊 Voces disponibles:', voices.length);
        console.log('👩 Voces femeninas:', femaleVoices.length);
        console.log('🇪🇸 Voces en español:', spanishVoices.length);
        
        // Priorizar voces femeninas en español, luego voces femeninas en general
        const preferredVoices = [
          ...femaleVoices.filter(v => spanishVoices.includes(v)),
          ...femaleVoices.filter(v => !spanishVoices.includes(v)),
          ...voices.filter(v => !femaleVoices.includes(v))
        ];
        
        console.log('🎯 Voces preferidas:', preferredVoices.length);
        setAvailableVoices(preferredVoices);
        setSelectedVoice(speechService.getCurrentVoice());
        
        console.log('✅ Voces cargadas correctamente');
      } catch (error) {
        console.error('❌ Error cargando voces:', error);
        setAvailableVoices([]);
      }
    };
    
    // Esperar un poco para que las voces se carguen
    setTimeout(loadVoices, 1000);
  }, []);

  // Función para hablar usando el servicio
  const speak = (text) => {
    if (!speechEnabled) {
      console.log('🎤 AIAssistant - Voz deshabilitada');
      return;
    }
    
    console.log('🎤 AIAssistant - Intentando hablar:', text.substring(0, 30) + '...');
    setIsSpeaking(true);
    
    try {
      speechService.speak(text, { 
        rate: speechRate,
        onStart: () => {
          console.log('🎤 AIAssistant - Habla iniciada');
          setIsSpeaking(true);
        },
        onEnd: () => {
          console.log('🎤 AIAssistant - Habla terminada');
          setIsSpeaking(false);
        },
        onError: (error) => {
          console.error('🎤 AIAssistant - Error al hablar:', error);
          setIsSpeaking(false);
        }
      });
    } catch (error) {
      console.error('🎤 AIAssistant - Error en speak:', error);
      setIsSpeaking(false);
    }
  };

  // Función para cambiar voz
  const changeVoice = (voice) => {
    speechService.setVoice(voice);
    setSelectedVoice(voice);
  };

  // Función para probar la voz
  const testVoice = () => {
    const testText = "¡Hola! Soy Russelo 2.0, tu asistente de IA. ¿Cómo puedo ayudarte hoy?";
    speechService.speak(testText, { 
      rate: speechRate,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false)
    });
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    
    const userMsg = { sender: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      // Llamar a la API de IA (puedes cambiar el provider: 'openai', 'gemini', 'ollama')
      const response = await callAIAPI(input, 'openai');
      const botMsg = { sender: 'bot', text: response };
      setMessages(prev => [...prev, botMsg]);
      
      // Hacer hablar a Russelo 2.0
      speak(response);
    } catch (error) {
      console.error('Error al llamar a la IA:', error);
      const errorMsg = { 
        sender: 'bot', 
        text: 'Lo siento, hay un problema con el servicio de IA. Por favor, intenta de nuevo más tarde.' 
      };
      setMessages(prev => [...prev, errorMsg]);
      speak(errorMsg.text);
    } finally {
      setLoading(false);
    }
  };

  // Detener el habla cuando se cierra el modal
  useEffect(() => {
    if (!open) {
      speechService.stop();
    }
  }, [open]);

  // Si no es visible, no renderizar nada
  if (!isVisible) {
    console.log('🎤 AIAssistant - No visible, no renderizando');
    return null;
  }

  console.log('🎤 AIAssistant - Renderizando botón flotante');

  return (
    <>
      {/* Botón flotante con fondo animado y icono de IA */}
      <button
        className={`${position} bottom-6 left-6 w-auto min-w-0 max-w-[140px] px-3 py-1 rounded-full shadow-2xl z-[9999] text-sm font-bold text-white transition-all duration-300 overflow-hidden group ${className} cursor-pointer`}
        style={{ 
          background: open ? 'none' : isDarkMode ? '#374151' : '#0074FF', 
          display: open ? 'none' : 'block', 
          position: position === 'relative' ? 'relative' : 'fixed',
          pointerEvents: 'auto'
        }}
        onClick={() => {
          console.log('Russelo 2.0 button clicked!');
          setOpen(true);
        }}
        type="button"
      >
        {/* Icono de IA */}
        <span className="inline-block mr-1" style={{ fontSize: 16 }} role="img" aria-label="IA">🤖</span>
        <span>Russelo 2.0</span>
      </button>

      {/* Modal a pantalla completa */}
      {open && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex flex-col items-center animate-fade-in">
          <div className={`relative w-full max-w-lg rounded-3xl shadow-2xl p-6 flex flex-col h-[80vh] mt-4 ${isDarkMode ? 'bg-gray-800 text-white' : 'bg-white'}`}>
            <button
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 text-2xl font-bold"
              onClick={() => setOpen(false)}
              aria-label="Cerrar"
            >
              ×
            </button>
            <h2 className="text-2xl font-extrabold text-center mb-4 text-blue-600 drop-shadow-lg tracking-wide">
              Russelo 2.0
              {isSpeaking && (
                <span className="ml-2 text-sm animate-pulse">🎤</span>
              )}
            </h2>
            <div className="text-xs text-center text-gray-500 mb-2">
              {(() => {
                try {
                  const supported = speechService.isSupported();
                  const voicesInfo = speechService.getVoicesInfo();
                  console.log('🎤 AIAssistant - Soporte de voz:', supported);
                  console.log('🎤 AIAssistant - Info voces:', voicesInfo);
                  
                  if (voicesInfo.isMobile) {
                    return supported ? '📱 Voz en español disponible' : '📱 Voz no disponible en móvil';
                  } else {
                    return supported ? '🔊 Voz en español disponible' : '🔇 Voz no disponible';
                  }
                } catch (error) {
                  console.error('Error verificando soporte de voz:', error);
                  return '🔇 Voz no disponible';
                }
              })()}
            </div>
            
            {/* Botón de prueba simple */}
            <button
              onClick={() => {
                console.log('🎤 AIAssistant - Botón de prueba clickeado');
                speak('¡Hola! Soy Russelo 2.0. ¿Cómo puedo ayudarte?');
              }}
              className="w-full bg-green-500 text-white py-2 rounded-lg mb-2 hover:bg-green-600"
            >
              🔊 Probar Voz
            </button>
            
            {/* Controles de voz simplificados */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="speechEnabled"
                  checked={speechEnabled}
                  onChange={(e) => setSpeechEnabled(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                />
                <label htmlFor="speechEnabled" className="text-sm font-medium">
                  🔊 Voz en Español
                </label>
              </div>
              
              {speechEnabled && (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-500">Velocidad:</span>
                  <input
                    type="range"
                    min="0.5"
                    max="1.5"
                    step="0.1"
                    value={speechRate}
                    onChange={(e) => setSpeechRate(parseFloat(e.target.value))}
                    className="w-16 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <span className="text-xs text-gray-500">{speechRate}x</span>
                </div>
              )}
            </div>
            
            {/* Área de chat con altura fija */}
            <div className={`flex-1 overflow-y-auto mb-3 max-h-[45vh] min-h-[30vh] rounded-xl p-3 border ${isDarkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
              {messages.map((msg, idx) => (
                <div key={idx} className={`mb-3 text-base flex ${msg.sender === 'bot' ? 'justify-start' : 'justify-end'}`}> 
                  <span className={`px-3 py-2 rounded-2xl shadow max-w-[80%] break-words ${
                    msg.sender === 'bot' 
                      ? isDarkMode 
                        ? 'bg-blue-600 text-white border-l-4 border-blue-400' 
                        : 'bg-blue-100 text-blue-800 border-l-4 border-blue-500'
                      : isDarkMode
                        ? 'bg-gray-600 text-white'
                        : 'bg-gray-200 text-gray-800'
                  }`}>
                    {msg.text}
                  </span>
                </div>
              ))}
              {loading && (
                <div className="mb-2 text-base text-left">
                  <span className={`px-3 py-2 rounded-2xl animate-pulse ${
                    isDarkMode 
                      ? 'bg-blue-600 text-white border-l-4 border-blue-400' 
                      : 'bg-blue-100 text-blue-800 border-l-4 border-blue-500'
                  }`}>🤖 Procesando...</span>
                </div>
              )}
            </div>
            
            {/* Campo de entrada fijo en la parte inferior */}
            <div className="mt-auto pt-2 border-t border-gray-200 dark:border-gray-600">
              <form onSubmit={handleSend} className="flex gap-2">
              <input
                type="text"
                placeholder="Escribe tu pregunta para Russelo 2.0..."
                  className={`flex-1 border rounded-xl px-3 py-3 text-base shadow focus:outline-none focus:ring-2 focus:ring-blue-400 ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-800'}`}
                value={input}
                onChange={e => setInput(e.target.value)}
                autoFocus
                disabled={loading}
              />
              <button 
                type="submit" 
                  className="bg-gradient-to-br from-blue-600 to-purple-500 text-white px-5 py-3 rounded-xl font-bold text-base shadow hover:from-blue-700 hover:to-purple-600 transition-all whitespace-nowrap" 
                disabled={loading}
              >
                Enviar
              </button>
            </form>
              <div className="text-xs text-gray-400 mt-2 text-center">* Russelo 2.0 - Asistente de Inteligencia Artificial con Voz</div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AIAssistant; 