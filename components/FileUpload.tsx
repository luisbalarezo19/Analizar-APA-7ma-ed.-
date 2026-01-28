
import React, { useRef } from 'react';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  isLoading: boolean;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, isLoading }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  return (
    <div 
      className={`relative border-2 border-dashed rounded-2xl p-12 transition-all flex flex-col items-center justify-center text-center
        ${isLoading ? 'border-gray-300 bg-gray-50 opacity-60' : 'border-blue-200 hover:border-blue-400 bg-blue-50/30'}`}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
    >
      <input 
        type="file" 
        className="hidden" 
        accept="application/pdf"
        onChange={handleFileChange}
        ref={inputRef}
        disabled={isLoading}
      />
      
      <div className="bg-white p-4 rounded-full shadow-sm mb-4">
        <svg className="w-10 h-10 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
        </svg>
      </div>
      
      <h3 className="text-lg font-semibold text-gray-900 mb-2">Sube tu trabajo de investigación</h3>
      <p className="text-gray-500 max-w-xs mx-auto mb-6">
        Arrastra un archivo PDF o haz clic para buscarlo. Analizaremos las citas y referencias bajo APA 7ma Ed.
      </p>
      
      <button 
        onClick={() => inputRef.current?.click()}
        disabled={isLoading}
        className="px-6 py-3 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
      >
        {isLoading ? 'Analizando...' : 'Seleccionar PDF'}
      </button>
      
      <p className="mt-4 text-xs text-gray-400 italic">
        Tamaño máximo recomendado: 10MB
      </p>
    </div>
  );
};

export default FileUpload;
