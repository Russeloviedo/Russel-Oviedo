import React, { useState, useEffect } from 'react';
import { signInWithGoogle, signUpWithEmail, signInWithEmail } from '../services/supabaseAuthService';

const AuthLoginForm = ({ onLoginSuccess }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Cargar credenciales guardadas al montar el componente
  useEffect(() => {
    const savedCredentials = localStorage.getItem('gymHunter_rememberMe');
    if (savedCredentials) {
      try {
        const { email: savedEmail, password: savedPassword } = JSON.parse(savedCredentials);
        setEmail(savedEmail);
        setPassword(savedPassword);
        setRememberMe(true);
      } catch (error) {
        console.error('Error al cargar credenciales guardadas:', error);
        localStorage.removeItem('gymHunter_rememberMe');
      }
    }
  }, []);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError('');
    try {
      const user = await signInWithGoogle();
      const userInfo = {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName || user.email.split('@')[0],
        photoURL: user.photoURL
      };
      onLoginSuccess(userInfo);
    } catch (error) {
      setError('Error al iniciar sesión con Google: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEmailAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      let user;
      if (isSignUp) {
        user = await signUpWithEmail(email, password);
      } else {
        user = await signInWithEmail(email, password);
      }
      
      // Guardar credenciales si "Recuérdame" está marcado
      if (rememberMe) {
        localStorage.setItem('gymHunter_rememberMe', JSON.stringify({ email, password }));
      } else {
        localStorage.removeItem('gymHunter_rememberMe');
      }
      
      const userInfo = {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName || user.email.split('@')[0],
        photoURL: user.photoURL
      };
      onLoginSuccess(userInfo);
    } catch (error) {
      let errorMessage = '';
      
      // Manejar errores específicos de autenticación
      switch (error.code) {
        case 'auth/email-already-in-use':
          errorMessage = 'Este correo electrónico ya está registrado. ¿Quieres iniciar sesión en su lugar?';
          break;
        case 'auth/user-not-found':
          errorMessage = 'No existe una cuenta con este correo electrónico. ¿Quieres registrarte?';
          break;
        case 'auth/wrong-password':
          errorMessage = 'Contraseña incorrecta. Por favor, verifica tu contraseña.';
          break;
        case 'auth/weak-password':
          errorMessage = 'La contraseña debe tener al menos 6 caracteres.';
          break;
        case 'auth/invalid-email':
          errorMessage = 'El formato del correo electrónico no es válido.';
          break;
        case 'auth/too-many-requests':
          errorMessage = 'Demasiados intentos fallidos. Intenta de nuevo en unos minutos.';
          break;
        case 'auth/network-request-failed':
          errorMessage = 'Error de conexión. Verifica tu conexión a internet.';
          break;
        default:
          errorMessage = `Error al ${isSignUp ? 'registrarse' : 'iniciar sesión'}: ${error.message}`;
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      {/* Background with diagonal split */}
      <div className="absolute inset-0">
        {/* Light green section (top right) - replacing orange */}
        <div className="absolute top-0 right-0 w-1/2 h-1/2 bg-green-400 transform rotate-12 origin-top-right" style={{backgroundColor: '#8BC34A'}}></div>
        <div className="absolute top-0 right-0 w-1/2 h-1/2 bg-green-500 transform rotate-12 origin-top-right shadow-lg" style={{backgroundColor: '#9CCC65'}}></div>
        
        {/* Dark blue/teal section (bottom left) - replacing cyan */}
        <div className="absolute bottom-0 left-0 w-1/2 h-1/2 transform -rotate-12 origin-bottom-left" style={{backgroundColor: '#2C5F7F'}}></div>
        <div className="absolute bottom-0 left-0 w-1/2 h-1/2 transform -rotate-12 origin-bottom-left shadow-lg" style={{backgroundColor: '#346B8E'}}></div>
      </div>

      {/* Main container */}
      <div className="relative z-10 w-full max-w-sm mx-4">
        {/* Login Card */}
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Header - Blue section */}
          <div className="text-white text-center py-6 relative" style={{backgroundColor: '#2C5F7F'}}>
            <h1 className="text-2xl font-semibold mb-4">Gimnasio Hunter</h1>
            {/* Profile icon circle that overlaps */}
            <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-1/2 w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-lg">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{color: '#2C5F7F'}}>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
          </div>

          {/* Body - White section */}
          <div className="bg-white pt-12 pb-6 px-8">
            {/* Form */}
            <form onSubmit={handleEmailAuth} className="space-y-6">
              {/* Email field */}
              <div className="space-y-2">
                <div className="flex items-center border-b border-gray-300 py-2">
                  <svg className="w-5 h-5 text-gray-400 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError('');
                    }}
                    className="flex-1 bg-transparent text-gray-700 placeholder-gray-500 focus:outline-none"
                    placeholder="Correo electrónico"
                  />
                </div>
              </div>
              
              {/* Password field */}
              <div className="space-y-2">
                <div className="flex items-center border-b border-gray-300 py-2">
                  <svg className="w-5 h-5 text-gray-400 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError('');
                    }}
                    className="flex-1 bg-transparent text-gray-700 placeholder-gray-500 focus:outline-none"
                    placeholder="Contraseña"
                  />
                  {/* Toggle password visibility */}
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="ml-2"
                  >
                    {showPassword ? (
                      <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                      </svg>
                    ) : (
                      <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {/* Remember me and Forgot password */}
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <input
                    id="rememberMe"
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 border-gray-300 rounded"
                    style={{color: '#2C5F7F'}}
                  />
                  <label htmlFor="rememberMe" className="ml-2 block text-sm text-gray-700">
                    Recuérdame
                  </label>
                </div>
                {!isSignUp && (
                  <button type="button" className="text-sm text-gray-500 hover:text-gray-700">
                    ¿Olvidaste tu contraseña?
                  </button>
                )}
              </div>

              {/* Error message */}
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <div className="flex">
                    <svg className="h-5 w-5 text-red-400 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div className="ml-3 flex-1">
                      <p className="text-sm text-red-700 mb-2">{error}</p>
                      
                      {/* Botones de acción rápida */}
                      {(error.includes('ya está registrado') || error.includes('No existe una cuenta')) && (
                        <div className="flex gap-2 mt-2">
                                                     {error.includes('ya está registrado') ? (
                             <button
                               type="button"
                               onClick={() => {
                                 setIsSignUp(false);
                                 setError('');
                               }}
                               className="px-3 py-1 text-white text-xs rounded transition-colors"
                               style={{backgroundColor: '#2C5F7F'}}
                             >
                               Iniciar sesión
                             </button>
                           ) : (
                             <button
                               type="button"
                               onClick={() => {
                                 setIsSignUp(true);
                                 setError('');
                               }}
                               className="px-3 py-1 text-white text-xs rounded transition-colors"
                               style={{backgroundColor: '#8BC34A'}}
                             >
                               Registrarse
                             </button>
                           )}
                          <button
                            type="button"
                            onClick={() => setError('')}
                            className="px-3 py-1 bg-gray-600 hover:bg-gray-700 text-white text-xs rounded transition-colors"
                          >
                            Cerrar
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Submit button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full text-white font-semibold py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center"
                style={{
                  backgroundColor: loading ? '#9CCC65' : '#8BC34A',
                  ':hover': { backgroundColor: '#9CCC65' }
                }}
              >
                                 {loading ? (
                   <div className="flex items-center">
                     <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                     {isSignUp ? 'Creando cuenta...' : 'Iniciando sesión...'}
                   </div>
                                 ) : (
                   isSignUp ? 'Registrarse' : 'Iniciar sesión'
                 )}
              </button>
            </form>

            {/* Google Sign In */}
            <div className="mt-6">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-gray-500">O continúa con</span>
                </div>
              </div>

              <button
                onClick={handleGoogleSignIn}
                disabled={loading}
                className="mt-4 w-full bg-white border border-gray-300 hover:bg-gray-50 disabled:bg-gray-100 text-gray-700 font-medium py-2 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center"
              >
                                 {loading ? (
                   <div className="flex items-center">
                     <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-gray-700 mr-2"></div>
                     Conectando...
                   </div>
                ) : (
                  <>
                    <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                    Google
                  </>
                )}
              </button>
            </div>

            {/* Toggle sign up/sign in */}
            <div className="mt-6 text-center">
              <button
                onClick={() => {
                  setIsSignUp(!isSignUp);
                  setError('');
                }}
                className="text-sm font-medium transition-colors"
                style={{color: '#2C5F7F'}}
                             >
                 {isSignUp ? '¿Ya tienes cuenta? Inicia sesión' : '¿No tienes cuenta? Regístrate'}
               </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthLoginForm;