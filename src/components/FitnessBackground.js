import React, { useEffect, useRef } from 'react';

const FitnessBackground = ({ isDarkMode }) => {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    // Configurar canvas para pantalla completa
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Configuración de elementos de gimnasio
    const gymElements = [];
    const elementCount = 15; // Reducido de 40 a 15
    
    // Tipos de elementos de gimnasio (sin círculos)
    const elementTypes = ['dumbbell', 'barbell', 'weight', 'hexagon'];
    
              class GymElement {
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 15 + 8;
        this.speedX = Math.random() * 0.8 - 0.4;
        this.speedY = Math.random() * 0.8 - 0.4;
        this.opacity = Math.random() * 0.4 + 0.2;
        this.depth = Math.random() * 3;
        this.type = elementTypes[Math.floor(Math.random() * elementTypes.length)];
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.02;
        this.color = isDarkMode 
          ? `rgba(59, 130, 246, ${this.opacity})` 
          : `rgba(147, 197, 253, ${this.opacity})`;
        this.accentColor = isDarkMode 
          ? `rgba(34, 197, 94, ${this.opacity * 0.8})` 
          : `rgba(34, 197, 94, ${this.opacity * 0.8})`;
      }

      update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.rotation += this.rotationSpeed;

        if (this.x > canvas.width + this.size || this.x < -this.size) this.speedX *= -1;
        if (this.y > canvas.height + this.size || this.y < -this.size) this.speedY *= -1;
      }

                    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        
        const depthSize = this.size * (1 + this.depth * 0.2);
        
        switch (this.type) {
          case 'dumbbell':
            this.drawDumbbell(depthSize);
            break;
          case 'barbell':
            this.drawBarbell(depthSize);
            break;
          case 'weight':
            this.drawWeight(depthSize);
            break;
          case 'hexagon':
            this.drawHexagon(depthSize);
            break;
          default:
            this.drawCircle(depthSize);
            break;
        }
        
        ctx.restore();
      }
      
      drawDumbbell(size) {
        // Barra central
        ctx.fillStyle = this.color;
        ctx.fillRect(-size * 0.8, -size * 0.1, size * 1.6, size * 0.2);
        
        // Pesas en los extremos
        ctx.fillStyle = this.accentColor;
        ctx.beginPath();
        ctx.arc(-size * 0.8, 0, size * 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(size * 0.8, 0, size * 0.3, 0, Math.PI * 2);
        ctx.fill();
        
        // Detalles de las pesas
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(-size * 0.8, 0, size * 0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(size * 0.8, 0, size * 0.15, 0, Math.PI * 2);
        ctx.fill();
      }
      
      drawBarbell(size) {
        // Barra principal
        ctx.fillStyle = this.color;
        ctx.fillRect(-size * 0.9, -size * 0.08, size * 1.8, size * 0.16);
        
        // Collares
        ctx.fillStyle = this.accentColor;
        ctx.fillRect(-size * 0.9, -size * 0.15, size * 0.1, size * 0.3);
        ctx.fillRect(size * 0.8, -size * 0.15, size * 0.1, size * 0.3);
        
        // Pesas
        ctx.fillStyle = this.accentColor;
        ctx.fillRect(-size * 0.7, -size * 0.25, size * 0.4, size * 0.5);
        ctx.fillRect(size * 0.3, -size * 0.25, size * 0.4, size * 0.5);
      }
      
      drawWeight(size) {
        // Peso circular con agujero
        ctx.fillStyle = this.accentColor;
        ctx.beginPath();
        ctx.arc(0, 0, size * 0.4, 0, Math.PI * 2);
        ctx.fill();
        
        // Agujero central
        ctx.fillStyle = isDarkMode ? '#1e3a8a' : '#dbeafe';
        ctx.beginPath();
        ctx.arc(0, 0, size * 0.15, 0, Math.PI * 2);
        ctx.fill();
        
        // Detalles
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, size * 0.4, 0, Math.PI * 2);
        ctx.stroke();
      }
      
      drawHexagon(size) {
        // Hexágono (representa una pesa hexagonal)
        ctx.fillStyle = this.accentColor;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const angle = (i * Math.PI) / 3;
          const x = Math.cos(angle) * size * 0.3;
          const y = Math.sin(angle) * size * 0.3;
          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.closePath();
        ctx.fill();
        
        // Borde
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

    // Crear elementos de gimnasio
    for (let i = 0; i < elementCount; i++) {
      gymElements.push(new GymElement());
    }

    // Función de animación
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Dibujar gradiente de fondo
      const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      if (isDarkMode) {
        gradient.addColorStop(0, '#1e3a8a');
        gradient.addColorStop(0.5, '#3730a3');
        gradient.addColorStop(1, '#1e40af');
      } else {
        gradient.addColorStop(0, '#dbeafe');
        gradient.addColorStop(0.5, '#e0e7ff');
        gradient.addColorStop(1, '#dbeafe');
      }
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Dibujar elementos de gimnasio
      gymElements.forEach(element => {
        element.update();
        element.draw();
      });

      // Conectar elementos cercanos con efecto de energía
      gymElements.forEach((element, index) => {
        for (let j = index + 1; j < gymElements.length; j++) {
          const dx = element.x - gymElements[j].x;
          const dy = element.y - gymElements[j].y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < 150) {
            const opacity = 0.1 * (1 - distance / 150) * (1 + (element.depth + gymElements[j].depth) * 0.3);
            ctx.strokeStyle = isDarkMode 
              ? `rgba(34, 197, 94, ${opacity})`
              : `rgba(34, 197, 94, ${opacity})`;
            ctx.lineWidth = 1 + (element.depth + gymElements[j].depth) * 0.3;
            ctx.beginPath();
            ctx.moveTo(element.x, element.y);
            ctx.lineTo(gymElements[j].x, gymElements[j].y);
            ctx.stroke();
          }
        }
      });

      // Efectos de luz dinámicos con estilo de gimnasio
      const time = Date.now() * 0.001;
      
      // Luz principal (energía azul) - reducida
      const lightGradient1 = ctx.createRadialGradient(
        canvas.width * 0.3 + Math.sin(time) * 50,
        canvas.height * 0.3 + Math.cos(time) * 50,
        0,
        canvas.width * 0.3 + Math.sin(time) * 50,
        canvas.height * 0.3 + Math.cos(time) * 50,
        100
      );
      
      // Luz secundaria (energía verde) - reducida
      const lightGradient2 = ctx.createRadialGradient(
        canvas.width * 0.7 + Math.cos(time * 0.8) * 40,
        canvas.height * 0.7 + Math.sin(time * 0.8) * 40,
        0,
        canvas.width * 0.7 + Math.cos(time * 0.8) * 40,
        canvas.height * 0.7 + Math.sin(time * 0.8) * 40,
        80
      );
      
      // Luz de motivación (energía dorada) - reducida
      const lightGradient3 = ctx.createRadialGradient(
        canvas.width * 0.5 + Math.sin(time * 1.5) * 30,
        canvas.height * 0.5 + Math.cos(time * 1.5) * 30,
        0,
        canvas.width * 0.5 + Math.sin(time * 1.5) * 30,
        canvas.height * 0.5 + Math.cos(time * 1.5) * 30,
        60
      );

      if (isDarkMode) {
        lightGradient1.addColorStop(0, 'rgba(59, 130, 246, 0.2)'); // Azul energía - reducido
        lightGradient1.addColorStop(1, 'rgba(59, 130, 246, 0)');
        lightGradient2.addColorStop(0, 'rgba(34, 197, 94, 0.2)'); // Verde fuerza - reducido
        lightGradient2.addColorStop(1, 'rgba(34, 197, 94, 0)');
        lightGradient3.addColorStop(0, 'rgba(245, 158, 11, 0.15)'); // Dorado motivación - reducido
        lightGradient3.addColorStop(1, 'rgba(245, 158, 11, 0)');
      } else {
        lightGradient1.addColorStop(0, 'rgba(147, 197, 253, 0.3)'); // Azul energía - reducido
        lightGradient1.addColorStop(1, 'rgba(147, 197, 253, 0)');
        lightGradient2.addColorStop(0, 'rgba(134, 239, 172, 0.3)'); // Verde fuerza - reducido
        lightGradient2.addColorStop(1, 'rgba(134, 239, 172, 0)');
        lightGradient3.addColorStop(0, 'rgba(251, 191, 36, 0.25)'); // Dorado motivación - reducido
        lightGradient3.addColorStop(1, 'rgba(251, 191, 36, 0)');
      }

      ctx.fillStyle = lightGradient1;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = lightGradient2;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = lightGradient3;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Efectos de energía pulsante - reducido
      const pulseTime = Math.sin(time * 2) * 0.5 + 0.5;
      ctx.fillStyle = isDarkMode 
        ? `rgba(34, 197, 94, ${0.05 * pulseTime})`
        : `rgba(134, 239, 172, ${0.08 * pulseTime})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isDarkMode]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none z-0"
      style={{ zIndex: -1 }}
    />
  );
};

export default FitnessBackground; 