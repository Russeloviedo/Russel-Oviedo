import React from 'react';

const AuthToggle = ({ useTempAuth, onToggle }) => {
  return (
    <div className="fixed top-4 right-4 z-50">
      <div className="bg-white rounded-lg shadow-lg p-3 border">
        <div className="flex items-center space-x-3">
          <span className="text-sm font-medium text-gray-700">
            {useTempAuth ? 'Temp Auth' : 'Supabase'}
          </span>
          <button
            onClick={onToggle}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
              useTempAuth ? 'bg-blue-600' : 'bg-gray-200'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                useTempAuth ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
        <div className="mt-2 text-xs text-gray-500 text-center">
          {useTempAuth ? 'Usuarios 1-15,000' : 'Supabase Auth'}
        </div>
      </div>
    </div>
  );
};

export default AuthToggle;
