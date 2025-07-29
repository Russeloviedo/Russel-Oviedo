import React, { useEffect, useRef, useState } from 'react';

const TRACK_WIDTH = 3;
const GAME_SPEED = 100;
const FOOD_INTERVAL = 1400;
const PLAYER_START = 1;
const HEALTHY = ['🥦', '🍎', '🥕', '🍌'];
const JUNK = ['🍔', '🍟', '🍩', '🍕'];
const IDEAL_WEIGHT = 70;
const MIN_WEIGHT = 55;
const MAX_WEIGHT = 90;

function getRandomLane() {
  return Math.floor(Math.random() * TRACK_WIDTH);
}

function getRandomFood() {
  if (Math.random() < 0.5) {
    return { type: 'healthy', icon: HEALTHY[Math.floor(Math.random() * HEALTHY.length)] };
  } else {
    return { type: 'junk', icon: JUNK[Math.floor(Math.random() * JUNK.length)] };
  }
}

const initialState = {
  playerLane: PLAYER_START,
  foods: [],
  weight: IDEAL_WEIGHT,
  health: 100,
  score: 0,
  status: 'playing',
  tick: 0,
};

function HealthyRunnerGame() {
  const [state, setState] = useState(initialState);
  const gameRef = useRef();
  const touchStartX = useRef(null);

  // Movimiento con teclado
  useEffect(() => {
    function handleKey(e) {
      if (state.status !== 'playing') return;
      if (e.key === 'ArrowLeft' && state.playerLane > 0) {
        setState(s => ({ ...s, playerLane: s.playerLane - 1 }));
      }
      if (e.key === 'ArrowRight' && state.playerLane < TRACK_WIDTH - 1) {
        setState(s => ({ ...s, playerLane: s.playerLane + 1 }));
      }
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [state.status, state.playerLane]);

  // Movimiento con touch
  useEffect(() => {
    function handleTouchStart(e) {
      if (e.touches.length === 1) {
        touchStartX.current = e.touches[0].clientX;
      }
    }
    function handleTouchEnd(e) {
      if (state.status !== 'playing') return;
      if (touchStartX.current == null) return;
      const dx = e.changedTouches[0].clientX - touchStartX.current;
      if (Math.abs(dx) > 30) {
        if (dx < 0 && state.playerLane > 0) {
          setState(s => ({ ...s, playerLane: s.playerLane - 1 }));
        } else if (dx > 0 && state.playerLane < TRACK_WIDTH - 1) {
          setState(s => ({ ...s, playerLane: s.playerLane + 1 }));
        }
      }
      touchStartX.current = null;
    }
    const area = gameRef.current;
    if (area) {
      area.addEventListener('touchstart', handleTouchStart);
      area.addEventListener('touchend', handleTouchEnd);
      return () => {
        area.removeEventListener('touchstart', handleTouchStart);
        area.removeEventListener('touchend', handleTouchEnd);
      };
    }
  }, [state.status, state.playerLane]);

  // Lógica principal del juego
  useEffect(() => {
    if (state.status !== 'playing') return;
    const interval = setInterval(() => {
      setState(s => {
        const newFoods = s.foods.map(f => ({ ...f, y: f.y + 1 }));
        let weight = s.weight;
        let health = s.health;
        let score = s.score;
        let eaten = false;
        const filteredFoods = [];
        for (const food of newFoods) {
          if (food.y === 5 && food.lane === s.playerLane) {
            eaten = true;
            if (food.type === 'healthy') {
              weight += 1;
              score += 10;
              health = Math.min(100, health + 2);
            } else {
              weight += 3;
              score += 2;
              health = Math.max(0, health - 10);
            }
          } else if (food.y > 5) {
            if (food.type === 'healthy') {
              weight -= 2;
              health = Math.max(0, health - 5);
            }
          } else {
            filteredFoods.push(food);
          }
        }
        let status = 'playing';
        if (weight < MIN_WEIGHT || weight > MAX_WEIGHT || health <= 0) {
          status = 'lose';
        } else if (s.tick > 60 * 30) {
          status = 'win';
        }
        return {
          ...s,
          foods: filteredFoods,
          weight,
          health,
          score,
          status,
          tick: s.tick + 1,
        };
      });
    }, GAME_SPEED);
    return () => clearInterval(interval);
  }, [state.status]);

  // Generar comida
  useEffect(() => {
    if (state.status !== 'playing') return;
    const interval = setInterval(() => {
      setState(s => ({
        ...s,
        foods: [
          ...s.foods,
          { ...getRandomFood(), lane: getRandomLane(), y: 0, id: Math.random() }
        ]
      }));
    }, FOOD_INTERVAL);
    return () => clearInterval(interval);
  }, [state.status]);

  function handleRestart() {
    setState(initialState);
  }

  // Barras visuales
  function Bar({ value, max, color, label }) {
    return (
      <div className="mb-1">
        <div className="flex justify-between text-xs font-bold mb-0.5">
          <span>{label}</span>
          <span>{value}</span>
        </div>
        <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden shadow-inner">
          <div
            className="h-3 rounded-full transition-all duration-300"
            style={{ width: `${(value / max) * 100}%`, background: color }}
          ></div>
        </div>
      </div>
    );
  }

  // Renderizado
  return (
    <div ref={gameRef} className="w-full max-w-md mx-auto mt-8 select-none">
      <h2 className="text-3xl font-extrabold text-center mb-4 text-purple-700 drop-shadow-lg tracking-wide">Healthy Runner</h2>
      <div className="bg-gradient-to-br from-green-200 via-blue-100 to-purple-100 rounded-3xl shadow-2xl p-4 border-4 border-purple-300 relative" style={{ width: 340, margin: '0 auto' }}>
        <Bar value={state.weight} max={MAX_WEIGHT} color="#fbbf24" label="Peso" />
        <Bar value={state.health} max={100} color="#34d399" label="Salud" />
        <div className="flex justify-between mb-2 mt-2">
          <div className="font-bold text-blue-700">Puntaje: {state.score}</div>
          <div className="font-bold text-gray-500">{state.status === 'playing' ? '🏃‍♂️' : ''}</div>
        </div>
        <div className="relative bg-gradient-to-t from-green-300 via-blue-200 to-white rounded-2xl overflow-hidden border-2 border-purple-400 shadow-lg" style={{ height: 340, width: 300, margin: '0 auto', boxShadow: '0 8px 32px #a78bfa55' }}>
          {/* Carriles */}
          {[...Array(TRACK_WIDTH)].map((_, lane) => (
            <div key={lane} style={{
              position: 'absolute',
              left: `${(lane * 100) / TRACK_WIDTH}%`,
              top: 0,
              width: `${100 / TRACK_WIDTH}%`,
              height: '100%',
              borderLeft: lane > 0 ? '2px dashed #a78bfa' : 'none',
              pointerEvents: 'none',
              opacity: 0.3
            }} />
          ))}
          {/* Sombra del personaje */}
          <div style={{
            position: 'absolute',
            left: `${(state.playerLane * 100) / TRACK_WIDTH + 17}%`,
            bottom: 18,
            width: 36,
            height: 10,
            background: 'rgba(0,0,0,0.18)',
            borderRadius: '50%',
            filter: 'blur(1px)',
            zIndex: 1,
            transition: 'left 0.1s',
          }} />
          {/* Personaje */}
          <div style={{
            position: 'absolute',
            left: `${(state.playerLane * 100) / TRACK_WIDTH + 15}%`,
            bottom: 30,
            fontSize: 48,
            transition: 'left 0.1s',
            zIndex: 2,
            filter: 'drop-shadow(0 2px 4px #0005)'
          }}>
            🧑‍🎤
          </div>
          {/* Comidas */}
          {state.foods.map(food => (
            <div key={food.id} style={{
              position: 'absolute',
              left: `${(food.lane * 100) / TRACK_WIDTH + 18}%`,
              top: `${food.y * 16 + 10}px`,
              fontSize: 36,
              zIndex: 3,
              transition: 'top 0.1s',
              filter: food.type === 'healthy' ? 'drop-shadow(0 0 6px #34d399)' : 'drop-shadow(0 0 6px #f87171)'
            }}>
              <span className={`inline-block rounded-xl border-2 px-2 py-1 ${food.type === 'healthy' ? 'bg-green-100 border-green-400' : 'bg-red-100 border-red-400'}`}>{food.icon}</span>
            </div>
          ))}
        </div>
        {state.status !== 'playing' && (
          <div className="mt-4 text-center">
            {state.status === 'win' ? (
              <>
                <div className="text-green-600 font-bold text-xl mb-2">¡Felicidades! ¡Lograste mantenerte saludable!</div>
                <div>Puntaje final: {state.score}</div>
              </>
            ) : (
              <>
                <div className="text-red-600 font-bold text-xl mb-2">¡Oh no! Tu salud se ha visto afectada.</div>
                <div>Peso final: {state.weight}kg | Salud: {state.health}</div>
                <div>Puntaje final: {state.score}</div>
              </>
            )}
            <button onClick={handleRestart} className="mt-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-xl font-bold shadow-lg hover:from-purple-600 hover:to-blue-600 transition-all">Jugar de nuevo</button>
          </div>
        )}
        <div className="mt-4 text-sm text-gray-500 text-center">
          Usa las flechas izquierda/derecha o desliza en móvil para moverte.<br />Come saludable, esquiva la chatarra, ¡pero no te saltes demasiadas comidas!
        </div>
      </div>
    </div>
  );
}

export default HealthyRunnerGame; 