import React from 'react';
import { ShieldAlert, FileText, Lock } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="bg-white border-b border-slate-200 py-6 px-4 sm:px-6 lg:px-8 shadow-xs">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 bg-orange-50 border border-orange-200 rounded-xl text-orange-600 mt-1 sm:mt-0 shrink-0">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
                  한화에어로스페이스 사내 도구
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-md bg-orange-50 text-orange-700 border border-orange-200">
                  팀장 보고용 1페이지
                </span>
              </div>
              <h1 id="app-title" className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1">
                보고서 초안 생성기
              </h1>
              <p id="app-subtitle" className="text-sm sm:text-base text-slate-600 mt-1">
                주제와 재료만 입력하면, 팀장 보고용 1페이지 초안으로 정리해 드립니다.
              </p>
            </div>
          </div>

          <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-3.5 flex items-start gap-3 text-xs sm:text-sm text-amber-900 max-w-xl">
            <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <span className="font-semibold block text-amber-900">
                보안 안내
              </span>
              <p className="text-amber-800 leading-relaxed">
                입력한 자료만을 바탕으로 작성합니다. 회사 기밀과 개인정보는 입력하지 마세요.
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
