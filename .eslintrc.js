module.exports = {
  env: {
    browser: true,
    es2021: true,
    node: true,
  },
  extends: [
    'eslint:recommended',
    'plugin:react/recommended',
    'plugin:react-hooks/recommended',
  ],
  parserOptions: {
    ecmaFeatures: {
      jsx: true,
    },
    ecmaVersion: 12,
    sourceType: 'module',
  },
  plugins: [
    'react',
  ],
  rules: {
    'no-undef': 'warn', // Cambiar de 'error' a 'warn' para APIs del navegador
    'react/prop-types': 'off', // Desactivar validación de PropTypes
  },
  globals: {
    // APIs del navegador que pueden no estar disponibles en desarrollo
    PublicKeyCredential: 'readonly',
    navigator: 'readonly',
    crypto: 'readonly',
    window: 'readonly',
    localStorage: 'readonly',
    console: 'readonly',
    setTimeout: 'readonly',
    clearTimeout: 'readonly',
    setInterval: 'readonly',
    clearInterval: 'readonly',
  },
};

