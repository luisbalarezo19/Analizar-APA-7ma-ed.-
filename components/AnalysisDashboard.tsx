
import React from 'react';
import { AnalysisResult, ConsistencyIssue, ReferenceItem } from '../types';
import { jsPDF } from 'jspdf';

interface AnalysisDashboardProps {
  result: AnalysisResult;
  onReset: () => void;
}

const AnalysisDashboard: React.FC<AnalysisDashboardProps> = ({ result, onReset }) => {
  const getScoreColor = (score: number) => {
    if (score >= 85) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getBadgeClass = (level: string) => {
    switch (level?.toLowerCase()) {
      case 'alta': return 'bg-green-100 text-green-800';
      case 'media': return 'bg-yellow-100 text-yellow-800';
      case 'baja': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const downloadPDFReport = () => {
    const doc = new jsPDF();
    const margin = 20;
    let y = 20;

    doc.setFontSize(22);
    doc.text("Reporte de Análisis Académico", margin, y);
    y += 10;
    doc.setFontSize(12);
    doc.text(`Tema: ${result.topic}`, margin, y);
    y += 10;
    doc.text(`Puntaje Global: ${result.overallScore}/100`, margin, y);
    y += 15;

    doc.setFontSize(14);
    doc.text("Resumen:", margin, y);
    y += 7;
    doc.setFontSize(10);
    const summaryLines = doc.splitTextToSize(result.summary, 170);
    doc.text(summaryLines, margin, y);
    y += (summaryLines.length * 5) + 10;

    doc.setFontSize(14);
    doc.text("Inconsistencias de Citas:", margin, y);
    y += 7;
    doc.setFontSize(10);
    result.consistencyIssues.forEach(issue => {
      const txt = `${issue.type === 'missing_reference' ? '[Falta en Bibliografía]' : '[Falta en Texto]'} ${issue.item}: ${issue.description}`;
      const issueLines = doc.splitTextToSize(txt, 170);
      doc.text(issueLines, margin, y);
      y += (issueLines.length * 5) + 2;
      if (y > 270) { doc.addPage(); y = 20; }
    });

    y += 10;
    doc.setFontSize(14);
    doc.text("Referencias Analizadas:", margin, y);
    y += 10;
    result.references.forEach((ref, i) => {
      doc.setFontSize(10);
      const refLines = doc.splitTextToSize(`${i+1}. ${ref.rawText}`, 170);
      doc.text(refLines, margin, y);
      y += (refLines.length * 5) + 2;
      doc.setFontSize(8);
      doc.text(`- Alineación Temática: ${ref.topicAlignmentScore}%`, margin + 5, y);
      y += 5;
      const justLines = doc.splitTextToSize(`- Justificación: ${ref.detailedTopicJustification}`, 160);
      doc.text(justLines, margin + 5, y);
      y += (justLines.length * 4) + 10;
      if (y > 270) { doc.addPage(); y = 20; }
    });

    doc.save(`Reporte_Análisis_${result.topic.slice(0, 20).replace(/\s/g, '_')}.pdf`);
  };

  const missingReferences = result.consistencyIssues.filter(i => i.type === 'missing_reference');
  const missingCitations = result.consistencyIssues.filter(i => i.type === 'missing_citation');

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col md:flex-row gap-6">
        {/* Summary Card */}
        <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Resumen del Análisis</h2>
              <p className="text-gray-600 text-sm leading-relaxed">{result.summary}</p>
            </div>
            <div className="text-right">
              <span className={`text-4xl font-extrabold ${getScoreColor(result.overallScore)}`}>
                {result.overallScore}
              </span>
              <span className="text-gray-400 text-sm block">Puntaje Global</span>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6 pt-6 border-t border-gray-50">
            <div>
              <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Tema Identificado</h4>
              <p className="text-gray-900 font-medium">{result.topic}</p>
            </div>
            <div>
              <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Cumplimiento APA 7</h4>
              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${getBadgeClass(result.apaComplianceLevel)}`}>
                {result.apaComplianceLevel || 'Pendiente'}
              </span>
            </div>
          </div>
        </div>

        {/* Actions/Quick Info */}
        <div className="md:w-72 space-y-4">
          <div className="bg-blue-600 text-white rounded-2xl p-6 shadow-lg shadow-blue-100">
            <h3 className="font-bold mb-2">Acciones de Reporte</h3>
            <p className="text-sm text-blue-100 mb-4 leading-snug">
              Exporta los hallazgos detallados de esta investigación.
            </p>
            <div className="space-y-2">
              <button 
                onClick={downloadPDFReport}
                className="w-full py-2 bg-white text-blue-600 rounded-lg font-semibold text-sm hover:bg-blue-50 transition-colors flex items-center justify-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                Descargar PDF
              </button>
              <button 
                onClick={onReset}
                className="w-full py-2 bg-blue-500 text-white rounded-lg font-semibold text-sm hover:bg-blue-400 transition-colors border border-blue-400"
              >
                Nuevo Análisis
              </button>
            </div>
          </div>
          
          <div className="bg-white border border-gray-100 rounded-2xl p-6">
            <h3 className="text-sm font-bold text-gray-900 mb-3">Recomendaciones</h3>
            <ul className="space-y-2">
              {result.generalRecommendations.map((rec, i) => (
                <li key={i} className="text-xs text-gray-600 flex gap-2">
                  <span className="text-blue-500 font-bold">•</span>
                  {rec}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Located Citations Section */}
      <div className="bg-gray-900 text-white rounded-2xl p-8 shadow-xl">
        <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
          <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
          Citas Detectadas en el Texto
        </h3>
        <div className="flex flex-wrap gap-2">
          {result.inTextCitationsDetected.map((citation, idx) => (
            <span key={idx} className="px-3 py-1.5 bg-gray-800 border border-gray-700 rounded-lg text-xs font-mono text-blue-300">
              {citation}
            </span>
          ))}
          {result.inTextCitationsDetected.length === 0 && (
            <p className="text-gray-500 italic text-sm">No se detectaron citas parentéticas o narrativas claras.</p>
          )}
        </div>
      </div>

      {/* Consistency Analysis Section */}
      <div className="bg-white border border-gray-100 rounded-2xl p-8 shadow-sm">
        <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
          <svg className="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
          </svg>
          Consistencia de Citas y Referencias
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <h4 className="text-sm font-bold text-red-700 flex items-center gap-2">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>
              Citas sin Referencia (Faltan en Bibliografía)
            </h4>
            {missingReferences.length > 0 ? (
              <ul className="space-y-2">
                {missingReferences.map((issue, i) => (
                  <li key={i} className="bg-red-50 p-3 rounded-lg border border-red-100">
                    <span className="block font-bold text-red-800 text-xs">{issue.item}</span>
                    <p className="text-[11px] text-red-600 leading-tight">{issue.description}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-green-600 bg-green-50 p-4 rounded-lg border border-green-100 flex items-center gap-2">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                Concordancia perfecta: todas las citas están en la bibliografía.
              </p>
            )}
          </div>

          <div className="space-y-4">
            <h4 className="text-sm font-bold text-amber-700 flex items-center gap-2">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
              Referencias no citadas (Huérfanas)
            </h4>
            {missingCitations.length > 0 ? (
              <ul className="space-y-2">
                {missingCitations.map((issue, i) => (
                  <li key={i} className="bg-amber-50 p-3 rounded-lg border border-amber-100">
                    <span className="block font-bold text-amber-800 text-xs truncate">{issue.item}</span>
                    <p className="text-[11px] text-amber-600 leading-tight">{issue.description}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-green-600 bg-green-50 p-4 rounded-lg border border-green-100 flex items-center gap-2">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                Uso eficiente: todas las referencias listadas han sido citadas.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Detailed References with Link Alignment */}
      <div>
        <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
          <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
          Análisis Profundo de Fuentes ({result.references.length})
        </h3>
        
        <div className="space-y-6">
          {result.references.map((ref, index) => (
            <div key={index} className="bg-white border border-gray-200 rounded-2xl overflow-hidden hover:shadow-md transition-all">
              <div className="p-8">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-6">
                  <div className="flex-1">
                    <p className="text-gray-900 font-mono text-sm leading-relaxed mb-4">
                      {ref.rawText}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-tight ${ref.isApa7Compliant ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                        {ref.isApa7Compliant ? 'APA OK' : 'Error Formato'}
                      </span>
                      <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-tight ${ref.isRelevant ? 'bg-blue-50 text-blue-700' : 'bg-orange-50 text-orange-700'}`}>
                        {ref.isRelevant ? 'Fuente Relevante' : 'Poca Relevancia'}
                      </span>
                    </div>
                  </div>
                  
                  <div className="md:w-48 bg-gray-50 rounded-xl p-4 text-center">
                    <div className="text-2xl font-black text-blue-600">{ref.topicAlignmentScore}%</div>
                    <div className="text-[10px] uppercase font-bold text-gray-400 mt-1">Alineación Temática</div>
                    <div className="mt-2 w-full bg-gray-200 rounded-full h-1.5">
                      <div 
                        className="bg-blue-600 h-1.5 rounded-full" 
                        style={{ width: `${ref.topicAlignmentScore}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-gray-50">
                  <div className="space-y-4">
                    <div>
                      <h5 className="font-bold text-gray-700 mb-1 text-xs uppercase tracking-wider flex items-center gap-2">
                        <div className="w-1 h-3 bg-blue-500 rounded-full"></div>
                        Justificación de Relevancia
                      </h5>
                      <p className="text-gray-600 text-xs leading-relaxed">{ref.detailedTopicJustification}</p>
                    </div>
                    <div>
                      <h5 className="font-bold text-gray-700 mb-1 text-xs uppercase tracking-wider flex items-center gap-2">
                        <div className="w-1 h-3 bg-indigo-500 rounded-full"></div>
                        Análisis de Enlace/URL
                      </h5>
                      <p className="text-gray-600 text-xs italic leading-relaxed">{ref.urlAnalysis}</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {!ref.isApa7Compliant && (
                      <div className="bg-red-50/50 rounded-xl p-4 border border-red-100">
                        <h5 className="font-bold text-red-700 mb-2 text-xs uppercase tracking-wider">Corrección Necesaria</h5>
                        <ul className="list-disc list-inside text-red-600 text-[11px] space-y-1 mb-3">
                          {ref.apaIssues.map((issue, i) => <li key={i}>{issue}</li>)}
                        </ul>
                        {ref.suggestedCorrection && (
                          <div className="mt-2">
                            <h6 className="text-[10px] font-bold text-red-800 uppercase mb-1">Versión Sugerida:</h6>
                            <p className="text-gray-900 font-mono text-[11px] bg-white p-2 rounded border border-red-100 select-all">{ref.suggestedCorrection}</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AnalysisDashboard;
