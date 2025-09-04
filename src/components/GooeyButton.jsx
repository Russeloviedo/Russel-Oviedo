import React, { useState } from "react";

export default function GooeyButton({
  children = "Gym Hunter Mexico",
  onClick,
  className = "",
}) {
  const [isPressed, setIsPressed] = useState(false);

  return (
    <div className="relative inline-block w-full max-w-sm mx-auto">
      {/* Filtro SVG para el efecto gooey */}
      <svg className="absolute -z-10 h-0 w-0">
        <filter id="gooey">
          <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur" />
          <feColorMatrix in="blur" mode="matrix" values="
              1 0 0 0 0
              0 1 0 0 0
              0 0 1 0 0
              0 0 0 18 -9" result="goo"
          />
          <feBlend in="SourceGraphic" in2="goo" />
        </filter>
      </svg>

      <button
        onClick={onClick}
        onTouchStart={() => setIsPressed(true)}
        onTouchEnd={() => setIsPressed(false)}
        onMouseDown={() => setIsPressed(true)}
        onMouseUp={() => setIsPressed(false)}
        onMouseLeave={() => setIsPressed(false)}
        className={[
          "relative isolate overflow-hidden rounded-3xl w-full",
          "px-8 py-6 sm:px-12 sm:py-8", // Responsive padding
          "font-black text-2xl sm:text-3xl text-white", // Responsive text
          "transition-all duration-200 active:scale-[0.95]", // Faster touch response
          "focus:outline-none focus:ring-4 focus:ring-pink-300/40",
          "bg-gradient-to-r from-fuchsia-500 via-pink-500 to-rose-500",
          "shadow-[0_8px_32px_-8px_rgba(236,72,153,0.6)]", // Mobile-optimized shadow
          "active:shadow-[0_4px_16px_-4px_rgba(236,72,153,0.8)]", // Pressed state
          "touch-manipulation", // Optimize for touch
          "select-none", // Prevent text selection
          className,
        ].join(" ")}
        style={{ filter: "url(#gooey)" }}
        aria-label={typeof children === "string" ? children : "Botón principal"}
      >
        {/* Efecto de presión visual */}
        <div className={`absolute inset-0 bg-white/20 transition-opacity duration-200 ${
          isPressed ? 'opacity-100' : 'opacity-0'
        }`}></div>

        {/* Blobs optimizados para móvil */}
        <span className="absolute -left-4 top-1/2 h-8 w-8 -translate-y-1/2 rounded-full bg-white/30 animate-[blob_4s_infinite]"></span>
        <span className="absolute -right-3 top-1/3 h-6 w-6 -translate-y-1/2 rounded-full bg-white/25 animate-[blob_5s_infinite_0.5s]"></span>
        <span className="absolute left-1/2 -bottom-3 h-7 w-7 -translate-x-1/2 rounded-full bg-white/20 animate-[blob_4.5s_infinite_0.3s]"></span>

        {/* Contenido del botón optimizado para móvil */}
        <div className="relative z-10 flex flex-col sm:flex-row items-center justify-center space-y-2 sm:space-y-0 sm:space-x-3">
          {/* Icono principal */}
          <div className="text-4xl sm:text-5xl animate-bounce">🏋️</div>
          
          {/* Texto principal */}
          <span className="text-center leading-tight">{children}</span>
          
          {/* Flecha que aparece solo en hover (desktop) */}
          <span className="hidden sm:block ml-1 transform transition-transform duration-300 group-hover:translate-x-1">→</span>
        </div>

        {/* Indicador táctil */}
        <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 text-white/60 text-xs">
          👆 Toca para comenzar
        </div>
      </button>

      {/* Sombras extendidas optimizadas para móvil */}
      <div className="absolute inset-0 bg-gradient-to-r from-fuchsia-500/20 via-pink-500/20 to-rose-500/20 rounded-3xl blur-xl -z-10"></div>

      {/* keyframes optimizados para móvil */}
      <style>{`
        @keyframes blob {
          0%, 100% { transform: translate(0,0) scale(1); }
          33% { transform: translate(4px,-3px) scale(1.04); }
          66% { transform: translate(-3px,3px) scale(0.98); }
        }
        
        /* Optimizaciones para móvil */
        @media (max-width: 640px) {
          button {
            -webkit-tap-highlight-color: transparent;
            -webkit-touch-callout: none;
            -webkit-user-select: none;
            -khtml-user-select: none;
            -moz-user-select: none;
            -ms-user-select: none;
            user-select: none;
          }
        }
      `}</style>
    </div>
  );
}
