// Servicio para manejar la funcionalidad de texto a voz
class SpeechService {
  constructor() {
    this.synthesis = window.speechSynthesis;
    this.voices = [];
    this.isSupported = this.checkSupport();
    this.currentUtterance = null;
    this.selectedVoice = null;
    this.isMobile = this.detectMobile();
    
    console.log('🎤 SpeechService inicializado');
    console.log('🎤 Soporte de voz:', this.isSupported);
    console.log('🎤 Es móvil:', this.isMobile);
    console.log('🎤 Synthesis disponible:', !!this.synthesis);
    
    // Cargar voces disponibles
    this.loadVoices();
  }

  // Detectar si es móvil
  detectMobile() {
    return /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  }

  // Verificar soporte mejorado
  checkSupport() {
    const hasSpeechSynthesis = 'speechSynthesis' in window;
    const hasSpeechSynthesisUtterance = 'SpeechSynthesisUtterance' in window;
    
    // En móviles, ser más permisivo
    if (this.detectMobile()) {
      console.log('🎤 SpeechService - Móvil detectado, verificando soporte...');
      return hasSpeechSynthesis && hasSpeechSynthesisUtterance;
    }
    
    return hasSpeechSynthesis && hasSpeechSynthesisUtterance;
  }

  // Cargar voces disponibles
  loadVoices() {
    if (!this.isSupported) {
      console.log('🎤 SpeechService - No soportado');
      return;
    }
    
    console.log('🎤 SpeechService - Cargando voces...');
    
    // Función para cargar voces
    const loadVoicesNow = () => {
      try {
        this.voices = this.synthesis.getVoices();
        console.log('🎤 SpeechService - Voces cargadas:', this.voices.length);
        this.selectBestVoice();
      } catch (error) {
        console.error('🎤 SpeechService - Error cargando voces:', error);
        // En móviles, intentar con voces por defecto
        if (this.isMobile) {
          this.voices = [];
          this.selectBestVoice();
        }
      }
    };
    
    // Si las voces ya están disponibles
    if (this.synthesis.getVoices().length > 0) {
      loadVoicesNow();
    } else {
      // Esperar a que las voces se carguen
      this.synthesis.addEventListener('voiceschanged', loadVoicesNow);
      
      // Timeout de seguridad - más largo en móviles
      setTimeout(() => {
        if (this.voices.length === 0) {
          console.log('🎤 SpeechService - Timeout, cargando voces disponibles');
          loadVoicesNow();
        }
      }, this.isMobile ? 5000 : 3000);
    }
  }

  // Seleccionar la mejor voz
  selectBestVoice() {
    if (!this.isSupported) {
      console.log('🎤 SpeechService - No hay voces disponibles');
      return;
    }
    
    console.log('🎤 SpeechService - Seleccionando mejor voz...');
    
    // En móviles, ser más flexible
    if (this.isMobile && this.voices.length === 0) {
      console.log('🎤 SpeechService - Móvil sin voces, usando síntesis por defecto');
      this.selectedVoice = null;
      return;
    }
    
    // Buscar voces en español mexicano
    const mexicanVoices = this.voices.filter(voice => 
      voice.lang.includes('es-MX') || voice.lang.includes('es-MX') ||
      voice.name.toLowerCase().includes('mexico') || voice.name.toLowerCase().includes('mexican')
    );
    
    // Buscar voces en español general
    const spanishVoices = this.voices.filter(voice => 
      voice.lang.includes('es') || voice.lang.includes('ES')
    );
    
    // Buscar voces femeninas en español mexicano
    const femaleMexicanVoices = mexicanVoices.filter(voice => this.isFemaleVoice(voice));
    
    // Buscar voces femeninas en español general
    const femaleSpanishVoices = spanishVoices.filter(voice => this.isFemaleVoice(voice));
    
    // Priorizar: voces femeninas mexicanas > voces mexicanas > voces femeninas en español > voces en español > síntesis por defecto
    let bestVoice = null;
    
    // 1. Voces femeninas mexicanas
    if (femaleMexicanVoices.length > 0) {
      bestVoice = femaleMexicanVoices[0];
      console.log('🎤 SpeechService - Voz femenina mexicana seleccionada:', bestVoice.name);
    }
    // 2. Cualquier voz mexicana
    else if (mexicanVoices.length > 0) {
      bestVoice = mexicanVoices[0];
      console.log('🎤 SpeechService - Voz mexicana seleccionada:', bestVoice.name);
    }
    // 3. Voces femeninas en español
    else if (femaleSpanishVoices.length > 0) {
      bestVoice = femaleSpanishVoices[0];
      console.log('🎤 SpeechService - Voz femenina en español seleccionada:', bestVoice.name);
    }
    // 4. Cualquier voz en español
    else if (spanishVoices.length > 0) {
      bestVoice = spanishVoices[0];
      console.log('🎤 SpeechService - Voz en español seleccionada:', bestVoice.name);
    }
    // 5. Síntesis por defecto (sin voz específica)
    else {
      console.log('🎤 SpeechService - Usando síntesis por defecto en español mexicano');
      this.selectedVoice = null;
      return;
    }
    
    this.selectedVoice = bestVoice;
  }

  // Detectar si una voz es femenina
  isFemaleVoice(voice) {
    const name = voice.name.toLowerCase();
    const femaleKeywords = [
      'female', 'mujer', 'woman', 'girl', 'lady', 'donna', 'maria', 'ana', 'sofia',
      'carmen', 'lucia', 'isabella', 'elena', 'claudia', 'patricia', 'monica'
    ];
    
    return femaleKeywords.some(keyword => name.includes(keyword));
  }

  // Obtener todas las voces femeninas disponibles
  getFemaleVoices() {
    return this.voices.filter(voice => this.isFemaleVoice(voice));
  }

  // Obtener voces en español
  getSpanishVoices() {
    return this.voices.filter(voice => 
      voice.lang.includes('es') || voice.lang.includes('ES')
    );
  }

  // Obtener voces en español mexicano
  getMexicanVoices() {
    return this.voices.filter(voice => 
      voice.lang.includes('es-MX') || voice.lang.includes('es-MX') ||
      voice.name.toLowerCase().includes('mexico') || voice.name.toLowerCase().includes('mexican')
    );
  }

  // Cambiar a una voz específica
  setVoice(voice) {
    this.selectedVoice = voice;
    console.log('🎤 SpeechService - Voz cambiada a:', voice.name);
  }

  // Hablar texto - Mejorado para móviles
  speak(text, options = {}) {
    if (!this.isSupported || !text) {
      console.log('🎤 SpeechService - No soportado o texto vacío');
      return;
    }
    
    console.log('🎤 SpeechService - Hablando:', text.substring(0, 50) + '...');
    
    // Detener cualquier habla anterior
    this.stop();
    
    try {
      const utterance = new SpeechSynthesisUtterance(text);
      
      // Configurar opciones - ajustadas para móviles
      utterance.lang = options.lang || 'es-MX';
      utterance.rate = options.rate || (this.isMobile ? 0.8 : 0.9);
      utterance.pitch = options.pitch || (this.isMobile ? 1.0 : 1.1);
      utterance.volume = options.volume || (this.isMobile ? 1.0 : 0.8);
      
      // Asignar voz seleccionada
      if (this.selectedVoice) {
        utterance.voice = this.selectedVoice;
        console.log('🎤 SpeechService - Usando voz:', this.selectedVoice.name);
      }
      
      // Eventos
      utterance.onstart = () => {
        console.log('🎤 SpeechService - Empezó a hablar');
        if (options.onStart) options.onStart();
      };
      
      utterance.onend = () => {
        console.log('🎤 SpeechService - Terminó de hablar');
        this.currentUtterance = null;
        if (options.onEnd) options.onEnd();
      };
      
      utterance.onerror = (event) => {
        console.error('🎤 SpeechService - Error:', event);
        this.currentUtterance = null;
        if (options.onError) options.onError();
      };
      
      this.currentUtterance = utterance;
      
      // En móviles, intentar múltiples veces si falla
      if (this.isMobile) {
        this.synthesis.speak(utterance);
        
        // Timeout de seguridad para móviles
        setTimeout(() => {
          if (this.synthesis.speaking) {
            console.log('🎤 SpeechService - Habla iniciada en móvil');
          } else {
            console.log('🎤 SpeechService - Reintentando en móvil...');
            this.synthesis.speak(utterance);
          }
        }, 100);
      } else {
        this.synthesis.speak(utterance);
      }
      
    } catch (error) {
      console.error('🎤 SpeechService - Error en speak:', error);
      if (options.onError) options.onError();
    }
  }

  // Detener el habla
  stop() {
    if (!this.isSupported) return;
    
    if (this.currentUtterance) {
      this.synthesis.cancel();
      this.currentUtterance = null;
      console.log('🎤 SpeechService - Habla detenida');
    }
  }

  // Pausar el habla
  pause() {
    if (!this.isSupported) return;
    this.synthesis.pause();
  }

  // Reanudar el habla
  resume() {
    if (!this.isSupported) return;
    this.synthesis.resume();
  }

  // Verificar si está hablando
  isSpeaking() {
    if (!this.isSupported) return false;
    return this.synthesis.speaking;
  }

  // Obtener voces disponibles
  getVoices() {
    return this.voices;
  }

  // Obtener la voz actual
  getCurrentVoice() {
    return this.selectedVoice;
  }

  // Verificar si el navegador soporta speech synthesis
  isSupported() {
    return this.isSupported === true;
  }

  // Obtener información de voces disponibles
  getVoicesInfo() {
    return {
      total: this.voices.length,
      spanish: this.getSpanishVoices().length,
      mexican: this.getMexicanVoices().length,
      female: this.getFemaleVoices().length,
      femaleSpanish: this.getSpanishVoices().filter(v => this.isFemaleVoice(v)).length,
      femaleMexican: this.getMexicanVoices().filter(v => this.isFemaleVoice(v)).length,
      current: this.selectedVoice?.name || 'No seleccionada',
      isMobile: this.isMobile
    };
  }
}

// Crear instancia global
const speechService = new SpeechService();

export default speechService; 