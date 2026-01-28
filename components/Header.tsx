
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-blue-600 p-2 rounded-lg">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-gray-900 tracking-tight">APA 7 Insight</h1>
        </div>
        <nav className="hidden md:flex space-x-8">
          <a href="#" className="text-sm font-medium text-gray-600 hover:text-blue-600">Inicio</a>
          <a href="#" className="text-sm font-medium text-gray-600 hover:text-blue-600">Guía APA</a>
          <a href="#" className="text-sm font-medium text-gray-600 hover:text-blue-600">Soporte</a>
        </nav>
      </div>
    </header>
  );
};

export default Header;
