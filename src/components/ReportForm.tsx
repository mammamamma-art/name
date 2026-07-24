import React from 'react';
import { ReportFormData, ReportType, ReportTone } from '../types';
import { Sparkles, RotateCcw, Info, Lightbulb, AlertCircle } from 'lucide-react';

interface ReportFormProps {
  formData: ReportFormData;
  setFormData: React.Dispatch<React.SetStateAction<ReportFormData>>;
  onGenerate: () => void;
  onReset: () => void;
  isLoading: boolean;
  validationError: string | null;
  setValidationError: (err: string | null) => void;
}

const REPORT_TYPES: { type: ReportType; label: string; desc: string }[] = [
  { type: '산업 동향', label: '산업 동향', desc: '시장 동향, 주요 이슈, 시사점' },
  { type: '주간 업무', label: '주간 업무', desc: '금주 실적, 주요 이슈, 차주 계획' },
  { type: '회의 결과', label: '회의 결과', desc: '개요, 논의사항, 결정사항, 후속조치' },
  { type: '출장 결과', label: '출장 결과', desc: '개요, 수행내용, 결과, 향후계획' },
  { type: '기타', label: '기타', desc: '사용자 지정 보고서 구조' },
];

export const ReportForm: React.FC<ReportFormProps> = ({
  formData,
  setFormData,
  onGenerate,
  onReset,
  isLoading,
  validationError,
  setValidationError
}) => {
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (validationError) setValidationError(null);
  };

  const handleTypeSelect = (type: ReportType) => {
    setFormData((prev) => ({ ...prev, reportType: type }));
    if (validationError) setValidationError(null);
  };

  const handleToneSelect = (tone: ReportTone) => {
    setFormData((prev) => ({ ...prev, tone }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.keywords.trim()) {
      setValidationError('주제 키워드를 입력해 주세요.');
      return;
    }
    if (!formData.reference.trim()) {
      setValidationError('참고 자료·메모를 입력해 주세요.');
      return;
    }
    onGenerate();
  };

  const applyPresetSample = (presetIndex: number) => {
    if (presetIndex === 1) {
      setFormData({
        author: '김한화',
        department: '해외사업팀',
        reportType: '산업 동향',
        keywords: '동유럽 방산시장 재편 및 K9 자주포 현지 생산 협력 동향',
        reference: `[주요 기사 및 출처 정보]
- 출처: 디펜스뉴스 (2026.07.15) http://example.com/defense/k9
- 유럽 각국의 국방비 증액 추진에 따라 동유럽 국가들의 포병 전력 현대화 사업 가속화됨.
- 폴란드 현지 조립 생산 2차 계약 협의가 진행 중이며, 루마니아 국방부도 K9 도입 검토 완료 단계 진입.
- 경쟁사인 독일 PzH2000 대비 빠른 납기와 가성비, 현지화 이점이 높게 평가됨.

[내부 업무 메모]
- 근거: 사용자 입력 업무 메모
- 현지 조イント벤처(JV) 설립 관련 법무 검토 필요.
- 3분기 현지 방산 전시회(MSPO) 참여 계획 수립 중.`,
        tone: '간결형'
      });
    } else if (presetIndex === 2) {
      setFormData({
        author: '김한화',
        department: '기획팀',
        reportType: '주간 업무',
        keywords: '하반기 추진 과제 점검 및 차기사업 기획 준비',
        reference: `[금주 업무 실적 메모]
- 하반기 사업계획 수립 가이드라인 각 부서 전달 완료.
- 사업부별 상반기 목표 대비 달성률(92%) 집계 및 분석 완료.
- 신규 우주항공 사업 부문 3개 과제 사전 검토 회의 진행.

[주요 이슈 및 차주 계획]
- 원자재 가격 상승에 따른 제조 원가율 상승 압박 존재.
- 차주(07/28~08/01) 기획팀 주관 사업부별 조정 회의 4회 실시 예정.
- 차기 전략물자 관련 법령 개정안 영향 분석 보고서 제출 예정.`,
        tone: '간결형'
      });
    } else if (presetIndex === 3) {
      setFormData({
        author: '김한화',
        department: '사업개발팀',
        reportType: '출장 결과',
        keywords: '영국 Farnborough 에어쇼 참가 및 주요 벤더 미팅 결과',
        reference: `[출장 개요]
- 출장지: 영국 런던 / 판보로 에어쇼 전시장
- 출장기간: 2026.07.18 ~ 2026.07.22 (3박 5일)
- 출장자: 사업개발팀 김한화 사원, 이파트장

[주요 수행 내용 및 결과]
- 글로벌 엔진 제조사 Rolls-Royce 협력 미팅 진행: MRO(정비) 협력 확대 기본 합의.
- BAE Systems 전략제휴 타당성 논의: 공동개발 워킹그룹 구성 추진.
- 해외 고객사 5개사 대상 차세대 가스터빈 기술 브리핑 2회 실시.

[이슈 및 향후 계획]
- 영국 측의 엄격한 기술이전 규제(Export Control) 검토 필요함.
- 8월 중 기술검토팀과 세부 NDA 체결 및 기술협력 로드맵 작성 제안.`,
        tone: '상세형'
      });
    }
    setValidationError(null);
  };

  return (
    <div id="report-form-card" className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-6">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <span>입력 정보</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            보고서 작성을 위한 기본 정보와 참고 자료를 입력해 주세요.
          </p>
        </div>

        {/* Preset sample buttons */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs font-medium text-slate-600 hidden sm:inline flex items-center gap-1">
            <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
            샘플 입력:
          </span>
          <button
            type="button"
            onClick={() => applyPresetSample(1)}
            className="text-xs bg-slate-100 hover:bg-orange-50 hover:text-orange-700 text-slate-700 px-2.5 py-1 rounded-md transition-colors border border-slate-200"
            title="산업 동향 예시 데이터 자동 입력"
          >
            산업동향
          </button>
          <button
            type="button"
            onClick={() => applyPresetSample(2)}
            className="text-xs bg-slate-100 hover:bg-orange-50 hover:text-orange-700 text-slate-700 px-2.5 py-1 rounded-md transition-colors border border-slate-200"
            title="주간 업무 예시 데이터 자동 입력"
          >
            주간업무
          </button>
          <button
            type="button"
            onClick={() => applyPresetSample(3)}
            className="text-xs bg-slate-100 hover:bg-orange-50 hover:text-orange-700 text-slate-700 px-2.5 py-1 rounded-md transition-colors border border-slate-200"
            title="출장 결과 예시 데이터 자동 입력"
          >
            출장결과
          </button>
        </div>
      </div>

      {validationError && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 text-sm p-3.5 rounded-xl flex items-start gap-2.5">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <span className="font-semibold block">입력 확인 필요</span>
            <p className="text-xs sm:text-sm">{validationError}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Author & Department */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="author-input" className="block text-xs font-bold text-slate-700 mb-1.5">
              1. 작성자 <span className="text-rose-500">*</span>
            </label>
            <input
              id="author-input"
              name="author"
              type="text"
              value={formData.author}
              onChange={handleChange}
              placeholder="예: 김한화"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all"
              required
            />
          </div>

          <div>
            <label htmlFor="department-input" className="block text-xs font-bold text-slate-700 mb-1.5">
              2. 소속팀 <span className="text-rose-500">*</span>
            </label>
            <input
              id="department-input"
              name="department"
              type="text"
              value={formData.department}
              onChange={handleChange}
              placeholder="예: 기획팀"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all"
              required
            />
          </div>
        </div>

        {/* Report Type Selection */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            3. 보고서 종류 <span className="text-rose-500">*</span>
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {REPORT_TYPES.map((item) => {
              const isSelected = formData.reportType === item.type;
              return (
                <button
                  key={item.type}
                  type="button"
                  id={`type-btn-${item.type}`}
                  onClick={() => handleTypeSelect(item.type)}
                  className={`p-3 text-left rounded-xl border text-xs sm:text-sm font-medium transition-all flex flex-col justify-between ${
                    isSelected
                      ? 'bg-orange-50/80 border-orange-500 text-orange-950 ring-1 ring-orange-500/40 shadow-2xs'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-slate-300'
                  }`}
                >
                  <span className={`font-bold ${isSelected ? 'text-orange-700' : 'text-slate-900'}`}>
                    {item.label}
                  </span>
                  <span className="text-[11px] text-slate-500 mt-1 font-normal leading-tight">
                    {item.desc}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom Structure Input (If 기타 selected) */}
        {formData.reportType === '기타' && (
          <div className="bg-orange-50/50 border border-orange-200/80 p-3.5 rounded-xl">
            <label htmlFor="custom-structure-input" className="block text-xs font-bold text-orange-950 mb-1">
              보고서 구성 요청사항
            </label>
            <input
              id="custom-structure-input"
              name="customStructure"
              type="text"
              value={formData.customStructure || ''}
              onChange={handleChange}
              placeholder="예: 제목 > 사업 배경 > 핵심 성과 > 리스크 관리 > 제언"
              className="w-full px-3.5 py-2 bg-white border border-orange-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500/30"
            />
            <p className="text-[11px] text-orange-800 mt-1">
              * 희망하는 목차나 구성 방식이 있다면 입력해 주세요. 미입력 시 범용 보고서 구조가 적용됩니다.
            </p>
          </div>
        )}

        {/* Subject Keywords */}
        <div>
          <label htmlFor="keywords-input" className="block text-xs font-bold text-slate-700 mb-1.5">
            4. 주제 키워드 <span className="text-rose-500">* (필수)</span>
          </label>
          <input
            id="keywords-input"
            name="keywords"
            type="text"
            value={formData.keywords}
            onChange={handleChange}
            placeholder="예: 유럽 방산시장 확대와 K9 수출 동향"
            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all font-medium"
            required
          />
        </div>

        {/* Reference Material / Notes */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="reference-input" className="block text-xs font-bold text-slate-700">
              5. 참고 자료·메모 <span className="text-rose-500">* (필수)</span>
            </label>
            <span className="text-[11px] text-slate-600">
              {formData.reference.length}자 입력됨
            </span>
          </div>
          <textarea
            id="reference-input"
            name="reference"
            rows={6}
            value={formData.reference}
            onChange={handleChange}
            placeholder="뉴스 본문, 기사, 회의록, 업무 메모, 출장 기록 등을 붙여넣어 주세요..."
            className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all leading-relaxed"
            required
          />
          <div className="flex items-start gap-1.5 mt-1.5 text-xs text-slate-600">
            <Info className="w-3.5 h-3.5 text-slate-600 shrink-0 mt-0.5" />
            <span>
              링크만으로는 원문 내용을 확인할 수 없으므로 핵심 내용을 함께 입력해 주세요.
            </span>
          </div>
        </div>

        {/* Tone Selection */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            6. 어조 <span className="text-rose-500">*</span>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              id="tone-btn-concise"
              onClick={() => handleToneSelect('간결형')}
              className={`p-3 rounded-xl border text-xs sm:text-sm font-medium transition-all flex flex-col items-center justify-center text-center ${
                formData.tone === '간결형'
                  ? 'bg-slate-900 text-white border-slate-900 shadow-2xs'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span className="font-bold">간결형</span>
              <span className={`text-[11px] mt-0.5 ${formData.tone === '간결형' ? 'text-slate-300' : 'text-slate-500'}`}>
                항목당 1~2문장 (핵심 위주)
              </span>
            </button>

            <button
              type="button"
              id="tone-btn-detailed"
              onClick={() => handleToneSelect('상세형')}
              className={`p-3 rounded-xl border text-xs sm:text-sm font-medium transition-all flex flex-col items-center justify-center text-center ${
                formData.tone === '상세형'
                  ? 'bg-slate-900 text-white border-slate-900 shadow-2xs'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span className="font-bold">상세형</span>
              <span className={`text-[11px] mt-0.5 ${formData.tone === '상세형' ? 'text-slate-300' : 'text-slate-500'}`}>
                항목당 2~3문장 (배경/근거)
              </span>
            </button>
          </div>
        </div>

        {/* Form Action Buttons */}
        <div className="pt-2 flex flex-col sm:flex-row gap-3">
          <button
            type="submit"
            id="generate-btn"
            disabled={isLoading}
            className={`flex-1 py-3.5 px-5 rounded-xl text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 transition-all shadow-sm ${
              isLoading
                ? 'bg-orange-400 cursor-not-allowed opacity-90'
                : 'bg-orange-600 hover:bg-orange-700 active:bg-orange-800 focus:ring-4 focus:ring-orange-500/30'
            }`}
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>초안 생성 중...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                <span>보고서 초안 생성</span>
              </>
            )}
          </button>

          <button
            type="button"
            id="reset-btn"
            onClick={onReset}
            disabled={isLoading}
            className="py-3.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors border border-slate-200 disabled:opacity-50"
          >
            <RotateCcw className="w-4 h-4 text-slate-500" />
            <span>입력 초기화</span>
          </button>
        </div>
      </form>
    </div>
  );
};
