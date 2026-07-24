export type ReportType = '산업 동향' | '주간 업무' | '회의 결과' | '출장 결과' | '기타';

export type ReportTone = '간결형' | '상세형';

export interface ReportFormData {
  author: string;
  department: string;
  reportType: ReportType;
  customStructure?: string;
  keywords: string;
  reference: string;
  tone: ReportTone;
}

export interface ReportGenerateRequest extends ReportFormData {}

export interface ReportGenerateResponse {
  success: boolean;
  code?: 'SECURITY_VIOLATION' | 'INSUFFICIENT_DATA' | 'API_ERROR' | 'EMPTY_RESULT';
  message?: string;
  reportText?: string;
  reportTitle?: string;
  metadata?: {
    reportType: ReportType;
    author: string;
    department: string;
    createdDate: string;
    tone: ReportTone;
    charCount: number;
  };
}
