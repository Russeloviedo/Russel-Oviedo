import React from 'react';

const LayoutFooter = () => {
  // The game trigger logic is now in HomeForm
  return (
    <footer
      className={`fixed bottom-0 left-1/2 -translate-x-1/2 w-48 h-16 rounded-full flex items-center justify-center transition-colors duration-300 bg-transparent shadow-none z-50`}
    >
      {/* This footer is now just a placeholder, the "Jugar" button is in HomeForm */}
      <span className="text-white font-bold text-lg"></span>
    </footer>
  );
};

export default LayoutFooter;