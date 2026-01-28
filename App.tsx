
import React, { useState } from 'react';
import Header from './components/Header';
import FileUpload from './components/FileUpload';
import AnalysisDashboard from './components/AnalysisDashboard';
import { AnalysisResult, AnalysisStatus } from './types';
import { analyzeAcademicPaper } from './services/geminiService';

const App: React.FC = () => {
  const [status, setStatus] = useState<AnalysisStatus>(AnalysisStatus.IDLE);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64String = reader.result as string;
        // Remove prefix (e.g., data:application/pdf;base64,)
        resolve(base64String.split(',')[1]);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const handleFileSelect = async (file: File) => {
    if (file.type !== 'application/pdf') {
      setError('Por favor, selecciona un archivo PDF válido.');
      return;
    }

    try {
      setStatus(AnalysisStatus.ANALYZING);
      setError(null);
      
      const base64 = await fileToBase64(file);
      const analysisResult = await analyzeAcademicPaper(base64);
      
      setResult(analysisResult);
      setStatus(AnalysisStatus.COMPLETED);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Ocurrió un error inesperado al procesar el archivo.');
      setStatus(AnalysisStatus.ERROR);
    }
  };

  const resetAnalysis = () => {
    setStatus(AnalysisStatus.IDLE);
    setResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        {status === AnalysisStatus.IDLE && (
          <div className="max-w-2xl mx-auto text-center space-y-8 mt-10">
            <div className="space-y-4">
              <span className="inline-block px-4 py-1.5 bg-blue-50 text-blue-600 rounded-full text-xs font-bold uppercase tracking-widest">
                Optimizado para APA 7ma Edición
              </span>
              <h2 className="text-4xl font-extrabold text-gray-900 leading-tight">
                Valida la Calidad de tu Investigación Académica
              </h2>
              <p className="text-lg text-gray-500 max-w-lg mx-auto leading-relaxed">
                Nuestra IA analiza tus citas, valida la relevancia temática de tus fuentes y detecta enlaces sospechosos o incorrectos en segundos.
              </p>
            </div>
            
            <FileUpload onFileSelect={handleFileSelect} isLoading={false} />
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-12 border-t border-gray-100">
              <div className="text-center">
                <div className="text-blue-600 font-bold text-lg mb-1">Citas APA 7</div>
                <div className="text-xs text-gray-400">Verificación estructural completa</div>
              </div>
              <div className="text-center">
                <div className="text-blue-600 font-bold text-lg mb-1">Contexto Temático</div>
                <div className="text-xs text-gray-400">Análisis de concordancia semántica</div>
              </div>
              <div className="text-center">
                <div className="text-blue-600 font-bold text-lg mb-1">Seguridad de Enlaces</div>
                <div className="text-xs text-gray-400">Validación de fuentes y URLs</div>
              </div>
            </div>
          </div>
        )}

        {status === AnalysisStatus.ANALYZING && (
          <div className="max-w-md mx-auto text-center py-24 space-y-6">
            <div className="relative inline-block">
              <div className="w-16 h-16 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin mx-auto"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
              </div>
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-bold text-gray-900">Procesando Documento...</h3>
              <p className="text-gray-500 text-sm animate-pulse">
                Leyendo contenido, extrayendo referencias y verificando normas APA 7...
              </p>
            </div>
          </div>
        )}

        {status === AnalysisStatus.COMPLETED && result && (
          <AnalysisDashboard result={result} onReset={resetAnalysis} />
        )}

        {(status === AnalysisStatus.ERROR || error) && (
          <div className="max-w-md mx-auto text-center py-20">
            <div className="bg-red-50 p-8 rounded-3xl border border-red-100">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-red-900 mb-2">Error de Análisis</h3>
              <p className="text-red-700 text-sm mb-6">{error || 'Hubo un problema procesando tu PDF.'}</p>
              <button 
                onClick={resetAnalysis}
                className="px-6 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors"
              >
                Reintentar
              </button>
            </div>
          </div>
        )}
      </main>

      <footer className="bg-white border-t border-gray-100 py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-sm text-gray-400">
            &copy; {new Date().getFullYear()} APA 7 Insight. Herramienta impulsada por IA para investigadores.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
