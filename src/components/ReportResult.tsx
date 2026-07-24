import React, { useState } from 'react';
import { ReportGenerateResponse } from '../types';
import { Copy, Check, FileCheck, FileText, AlertTriangle, Printer, HelpCircle } from 'lucide-react';

interface ReportResultProps {
  reportResponse: ReportGenerateResponse | null;
  isLoading: boolean;
}

export const ReportResult: React.FC<ReportResultProps> = ({ reportResponse, isLoading }) => {
  const [copied, setCopied] = useState(false);
  const [copyMode, setCopyMode] = useState<'plain' | 'markdown'>('plain');

  if (isLoading) {
    return (
      <div id="report-result-card" className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 flex flex-col items-center justify-center min-h-[520px] text-center space-y-4">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-orange-100 border-t-orange-600 rounded-full animate-spin" />
          <FileText className="w-6 h-6 text-orange-600 absolute inset-0 m-auto" />
        </div>
        <div className="space-y-1.5 max-w-sm">
          <h3 className="text-base font-bold text-slate-900">팀장 보고용 초안 작성 중</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            입력된 참고 자료만을 바탕으로 개조식 보고서 구조화 및 어조 가공을 수행하고 있습니다...
          </p>
        </div>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-600 space-y-1 w-full max-w-xs">
          <div className="flex items-center gap-1.5 justify-center font-semibold text-slate-700">
            <span>AI 품질 자가 점검 항목</span>
          </div>
          <ul className="text-[11px] text-slate-500 space-y-0.5 text-left list-disc list-inside">
            <li>입력에 없는 사실/수치 환각 방지</li>
            <li>불명확한 내용 [확인 필요] 자동 표기</li>
            <li>개조식 보고체 (~함, ~임) 검증</li>
            <li>A4 1페이지 분량 제한 준수</li>
          </ul>
        </div>
      </div>
    );
  }

  if (!reportResponse || !reportResponse.success || !reportResponse.reportText) {
    return (
      <div id="report-result-card" className="bg-slate-50/70 border border-dashed border-slate-300 rounded-2xl p-8 sm:p-12 flex flex-col items-center justify-center min-h-[520px] text-center">
        <div className="w-14 h-14 bg-slate-100 border border-slate-200 rounded-2xl flex items-center justify-center text-slate-400 mb-4 shadow-2xs">
          <FileText className="w-7 h-7" />
        </div>
        <h3 className="text-base font-bold text-slate-700 mb-1">
          생성된 보고서 초안이 여기에 표시됩니다.
        </h3>
        <p className="text-xs sm:text-sm text-slate-500 max-w-sm leading-relaxed">
          좌측 입력 폼에 주제 키워드와 참고 자료를 작성한 후 <br className="hidden sm:inline" />
          <span className="font-semibold text-slate-700">[보고서 초안 생성]</span> 버튼을 눌러주세요.
        </p>
      </div>
    );
  }

  const { reportText, metadata } = reportResponse;

  const handleCopy = () => {
    let textToCopy = reportText;
    if (copyMode === 'plain') {
      // Convert markdown headers and bullet markers to plain clean text
      textToCopy = reportText
        .replace(/^#+\s*/gm, '')
        .replace(/\*\*/g, '')
        .replace(/`/g, '');
    }

    navigator.clipboard.writeText(textToCopy).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    });
  };

  // Helper to render text lines with highlight on [확인 필요] tags
  const renderFormattedLines = (text: string) => {
    const lines = text.split('\n');
    return lines.map((line, idx) => {
      // Headers
      if (line.startsWith('# ')) {
        return (
          <h2 key={idx} className="text-xl sm:text-2xl font-bold text-slate-900 border-b-2 border-slate-800 pb-2 mb-4 mt-2">
            {line.replace('# ', '')}
          </h2>
        );
      }
      if (line.startsWith('## ')) {
        return (
          <h3 key={idx} className="text-base sm:text-lg font-bold text-slate-900 bg-slate-100/80 border-l-4 border-orange-500 px-3 py-1.5 my-3 rounded-r-md">
            {line.replace('## ', '')}
          </h3>
        );
      }
      if (line.startsWith('### ')) {
        return (
          <h4 key={idx} className="text-sm sm:text-base font-bold text-slate-800 my-2">
            {line.replace('### ', '')}
          </h4>
        );
      }

      // Process inline highlights for [확인 필요]
      const parts = line.split(/(\[확인 필요(?::\s*자료 간 내용 상이)?\])/g);

      return (
        <p key={idx} className={`text-xs sm:text-sm leading-relaxed text-slate-800 ${line.trim().startsWith('-') || line.trim().startsWith('·') ? 'pl-2 py-0.5' : 'py-0.5'}`}>
          {parts.map((part, pIdx) => {
            if (part.startsWith('[확인 필요')) {
              return (
                <span
                  key={pIdx}
                  className="inline-flex items-center gap-1 font-bold text-amber-900 bg-amber-100 border border-amber-300 px-1.5 py-0.5 rounded text-[11px] mx-0.5"
                >
                  <AlertTriangle className="w-3 h-3 text-amber-700 inline" />
                  {part}
                </span>
              );
            }
            return part;
          })}
        </p>
      );
    });
  };

  const containsVerificationNeeded = reportText.includes('[확인 필요]');

  return (
    <div id="report-result-card" className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
      {/* Top Banner / Toast feedback */}
      {copied && (
        <div id="copy-success-toast" className="bg-emerald-600 text-white text-xs sm:text-sm py-2.5 px-4 text-center font-bold flex items-center justify-center gap-2 animate-fadeIn">
          <Check className="w-4 h-4" />
          <span>보고서 초안이 클립보드에 복사되었습니다.</span>
        </div>
      )}

      {/* Document Header Metadata */}
      <div className="bg-slate-900 text-white p-5 sm:p-6 border-b border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <span className="bg-orange-600 text-white text-xs font-bold px-2.5 py-1 rounded-md">
              {metadata?.reportType || '보고서 초안'}
            </span>
            <span className="bg-slate-800 text-slate-300 text-xs px-2.5 py-1 rounded-md">
              {metadata?.tone || '간결형'}
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>A4 1페이지 기준</span>
            <span>•</span>
            <span className="font-mono text-slate-200">{metadata?.charCount ? `${metadata.charCount.toLocaleString()}자` : ''}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs text-slate-300 bg-slate-800/80 p-3 rounded-xl border border-slate-700/60">
          <div>
            <span className="text-slate-400 block text-[11px]">작성자</span>
            <span className="font-semibold text-white">{metadata?.author || '김한화'}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">소속팀</span>
            <span className="font-semibold text-white">{metadata?.department || '기획팀'}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">작성일</span>
            <span className="font-semibold text-white">{metadata?.createdDate}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">구분</span>
            <span className="font-semibold text-white">팀장 보고용</span>
          </div>
        </div>
      </div>

      {/* Verification Notice Banner if needed */}
      {containsVerificationNeeded && (
        <div className="bg-amber-50 border-b border-amber-200 p-3 px-5 flex items-center gap-2 text-xs text-amber-900">
          <HelpCircle className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            보고서 초안에 <strong className="font-bold underline text-amber-950">[확인 필요]</strong> 표시된 항목은 추가 확인 또는 원천 자료 보완이 필요한 부분입니다.
          </span>
        </div>
      )}

      {/* Document Content View */}
      <div id="report-document-body" className="p-6 sm:p-8 space-y-2 bg-white min-h-[420px] font-sans selection:bg-orange-100">
        {renderFormattedLines(reportText)}
      </div>

      {/* Bottom Action Footer */}
      <div className="bg-slate-50 border-t border-slate-200 p-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span className="font-medium text-slate-700">복사 형식:</span>
          <button
            type="button"
            onClick={() => setCopyMode('plain')}
            className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
              copyMode === 'plain'
                ? 'bg-slate-800 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            일반 텍스트
          </button>
          <button
            type="button"
            onClick={() => setCopyMode('markdown')}
            className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
              copyMode === 'markdown'
                ? 'bg-slate-800 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            마크다운
          </button>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            id="copy-report-btn"
            onClick={handleCopy}
            className="flex-1 sm:flex-none py-2.5 px-5 bg-slate-900 hover:bg-slate-800 active:bg-slate-950 text-white rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all shadow-2xs"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" />
                <span>복사 완료</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>복사하기</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
