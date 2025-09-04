import React, { useState } from "react";
import GooeyButton from "./GooeyButton";
import HealthFactsDisplay from "./HealthFactsDisplay";

export default function DashboardWelcomeCard({ onNavigate }) {
  const [showFacts, setShowFacts] = useState(false);

  const handleButtonClick = () => {
    setShowFacts(true);
  };

  const handleNavigateToEmployeeData = () => {
    // Navegar directamente a la página de datos de empleado
    onNavigate('home');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Fondo expandido que cubre toda la pantalla */}
      <div className="fixed inset-0 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        {/* Partículas flotantes */}
        <div className="absolute top-20 left-10 w-2 h-2 bg-pink-400 rounded-full animate-ping opacity-75"></div>
        <div className="absolute top-40 right-20 w-1 h-1 bg-purple-400 rounded-full animate-pulse opacity-60"></div>
        <div className="absolute bottom-32 left-1/4 w-3 h-3 bg-blue-400 rounded-full animate-bounce opacity-50"></div>
        <div className="absolute top-1/2 right-1/3 w-2 h-2 bg-green-400 rounded-full animate-ping opacity-70"></div>
        <div className="absolute bottom-20 right-10 w-1 h-1 bg-yellow-400 rounded-full animate-pulse opacity-80"></div>
      </div>

      {/* Contenido principal */}
      <div className="relative z-10 text-center max-w-2xl mx-auto">
        {!showFacts ? (
          <>
            {/* Título principal */}
            <h1 className="text-4xl sm:text-6xl font-black text-white mb-8 opacity-0 animate-[fadeIn_1s_ease-out_forwards]">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-purple-400">
                Gym Hunter
              </span>
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">
                México
              </span>
            </h1>

            {/* Descripción */}
            <p className="text-lg sm:text-xl text-white/80 mb-12 leading-relaxed max-w-lg mx-auto">
              Tu compañero personal para alcanzar tus metas fitness. 
              Descubre datos increíbles sobre salud y bienestar.
            </p>

            {/* Botón principal */}
            <GooeyButton onClick={handleButtonClick}>
              Gym Hunter Mexico
            </GooeyButton>

            {/* Texto adicional */}
            <p className="text-sm text-white/60 mt-8">
              💪 Toca para descubrir datos curiosos de salud
            </p>
          </>
        ) : (
          <HealthFactsDisplay
            onNavigateToEmployeeData={handleNavigateToEmployeeData}
          />
        )}
      </div>

      {/* Estilos de animación inline */}
      <style dangerouslySetInnerHTML={{
        __html: `
          @keyframes fadeIn {
            from { 
              opacity: 0; 
              transform: translateY(20px); 
            }
            to { 
              opacity: 1; 
              transform: translateY(0); 
            }
          }
        `
      }} />
    </div>
  );
}