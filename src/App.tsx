import React, { useState } from 'react';
import { Header } from './components/Header';
import { ReportForm } from './components/ReportForm';
import { ReportResult } from './components/ReportResult';
import { ReportFormData, ReportGenerateResponse } from './types';
import { ShieldAlert, CheckCircle2 } from 'lucide-react';

const INITIAL_FORM_DATA: ReportFormData = {
  author: '김한화',
  department: '기획팀',
  reportType: '산업 동향',
  customStructure: '',
  keywords: '',
  reference: '',
  tone: '간결형',
};

export default function App() {
  const [formData, setFormData] = useState<ReportFormData>(INITIAL_FORM_DATA);
  const [reportResponse, setReportResponse] = useState<ReportGenerateResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [securityAlertMessage, setSecurityAlertMessage] = useState<string | null>(null);

  const handleGenerate = async () => {
    setIsLoading(true);
    setValidationError(null);
    setSecurityAlertMessage(null);

    try {
      const response = await fetch('/api/generate-report', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data: ReportGenerateResponse = await response.json();

      if (!response.ok || !data.success) {
        if (data.code === 'SECURITY_VIOLATION') {
          setSecurityAlertMessage(
            data.message ||
              '기밀정보 또는 개인정보로 의심되는 내용이 포함되어 있어 처리를 중단했습니다. 해당 내용을 삭제하거나 비식별화한 후 다시 입력해 주세요.'
          );
          setReportResponse(null);
        } else if (data.code === 'INSUFFICIENT_DATA') {
          setValidationError(
            data.message ||
              '입력 자료가 부족하여 신뢰할 수 있는 보고서 초안을 작성하기 어렵습니다. 주요 사실, 일정, 결과 또는 출처를 추가해 주세요.'
          );
          setReportResponse(null);
        } else {
          setValidationError(
            data.message ||
              '보고서 생성 중 오류가 발생했습니다. 입력 내용을 확인한 후 다시 시도해 주세요.'
          );
          setReportResponse(null);
        }
      } else {
        setReportResponse(data);
      }
    } catch (error) {
      console.error('Failed to generate report:', error);
      setValidationError(
        '보고서 생성 중 오류가 발생했습니다. 입력 내용을 확인한 후 다시 시도해 주세요.'
      );
      setReportResponse(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setFormData(INITIAL_FORM_DATA);
    setReportResponse(null);
    setValidationError(null);
    setSecurityAlertMessage(null);
  };

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-900 font-sans flex flex-col">
      <Header />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Security Alert Banner (If Security Violation Triggered) */}
        {securityAlertMessage && (
          <div
            id="security-violation-alert"
            className="bg-rose-50 border-2 border-rose-300 rounded-2xl p-5 shadow-sm flex items-start gap-3.5 text-rose-950 animate-fadeIn"
          >
            <ShieldAlert className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h3 className="font-bold text-sm sm:text-base text-rose-900">
                보안 및 개인정보 감지 - 처리 중단
              </h3>
              <p className="text-xs sm:text-sm text-rose-800 leading-relaxed font-medium">
                {securityAlertMessage}
              </p>
            </div>
          </div>
        )}

        {/* Core Workspace: 2 Column Layout for Desktop, 1 Column for Mobile */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Form */}
          <div className="lg:col-span-6 xl:col-span-5 space-y-6">
            <ReportForm
              formData={formData}
              setFormData={setFormData}
              onGenerate={handleGenerate}
              onReset={handleReset}
              isLoading={isLoading}
              validationError={validationError}
              setValidationError={setValidationError}
            />
          </div>

          {/* Right Column: Result Output */}
          <div className="lg:col-span-6 xl:col-span-7">
            <ReportResult reportResponse={reportResponse} isLoading={isLoading} />
          </div>
        </div>

        {/* Footnote / Guidelines */}
        <section className="bg-white border border-slate-200 rounded-2xl p-5 text-xs text-slate-500 space-y-2">
          <h4 className="font-bold text-slate-700 text-xs flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>보고서 작성 및 사용 가이드</span>
          </h4>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-slate-600 list-disc list-inside leading-relaxed">
            <li>
              <strong>엄격한 팩트 준수:</strong> 입력된 주제 키워드와 참고 자료에 기재된 내용만을 기반으로 환각 없이 생성합니다.
            </li>
            <li>
              <strong>[확인 필요] 검토:</strong> 출처가 부족하거나 불명확한 수치/사실은 <code className="bg-amber-100 text-amber-900 px-1 py-0.5 rounded font-mono text-[11px]">[확인 필요]</code>로 자동 표기되므로 보고 전 확인해 주세요.
            </li>
            <li>
              <strong>A4 1페이지 최적화:</strong> 팀장보고 표준 분량인 약 1,600자~2,200자 이내로 개조식 보고체(~함, ~임)로 정돈됩니다.
            </li>
            <li>
              <strong>데이터 비저장:</strong> 입력 내용과 생성 결과는 데이터베이스에 저장되지 않으며 세션 종료 시 소멸됩니다.
            </li>
          </ul>
        </section>
      </main>

      <footer className="bg-white border-t border-slate-200 py-4 px-4 text-center text-xs text-slate-500">
        <p>Hanwha Aerospace Report Generator • 사내 팀장 보고용 1페이지 초안 작성 도구</p>
      </footer>
    </div>
  );
}
