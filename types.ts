
export interface ReferenceItem {
  rawText: string;
  isApa7Compliant: boolean;
  apaIssues: string[];
  isRelevant: boolean;
  relevanceJustification: string;
  urlAnalysis: string;
  topicAlignmentScore: number; // 0 to 100
  detailedTopicJustification: string;
  suggestedCorrection?: string;
}

export interface ConsistencyIssue {
  type: 'missing_reference' | 'missing_citation';
  item: string;
  description: string;
}

export interface AnalysisResult {
  topic: string;
  summary: string;
  overallScore: number; // 0 to 100
  apaComplianceLevel: 'Alta' | 'Media' | 'Baja';
  references: ReferenceItem[];
  consistencyIssues: ConsistencyIssue[];
  inTextCitationsDetected: string[]; // e.g., ["(García, 2023)", "Pérez (2010)"]
  generalRecommendations: string[];
}

export enum AnalysisStatus {
  IDLE = 'IDLE',
  UPLOADING = 'UPLOADING',
  ANALYZING = 'ANALYZING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}
