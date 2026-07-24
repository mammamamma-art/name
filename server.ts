import express, { Request, Response } from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { ReportGenerateRequest, ReportGenerateResponse } from "./src/types.js";

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "5mb" }));

// Initialize GoogleGenAI SDK with server-side API key
const getAiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is missing.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// Regex-based pre-scanner for obvious sensitive patterns
function scanForSensitivePatterns(text: string): boolean {
  // 1. Resident registration number: e.g., 900101-1234567 or 13 digits
  const residentIdPattern = /\b\d{6}-[1-4]\d{6}\b/;
  // 2. Phone numbers: 010-1234-5678, 02-123-4567, etc.
  const phonePattern = /\b(01[016789]|02|0[3-6][1-5])[-.\s]?\d{3,4}[-.\s]?\d{4}\b/;
  // 3. Personal emails
  const emailPattern = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/;
  // 4. Credit cards & bank accounts (12-16 digits with dividers)
  const cardPattern = /\b\d{4}[-.\s]?\d{4}[-.\s]?\d{4}[-.\s]?\d{4}\b/;
  // 5. API keys / tokens
  const apiKeyPattern = /\b(sk-[a-zA-Z0-9]{20,}|AIza[0-9A-Za-z-_]{35}|ghp_[a-zA-Z0-9]{36})\b/;

  if (
    residentIdPattern.test(text) ||
    phonePattern.test(text) ||
    emailPattern.test(text) ||
    cardPattern.test(text) ||
    apiKeyPattern.test(text)
  ) {
    return true;
  }

  // Confidential labels / keywords
  const explicitSecurityKeywords = [
    "대외비", "기밀", "극비", "내부한정",
    "군사보안", "수출통제", "비공개 성능", "비공개 개발"
  ];

  for (const kw of explicitSecurityKeywords) {
    if (text.includes(kw)) {
      return true;
    }
  }

  return false;
}

app.post("/api/generate-report", async (req: Request, res: Response) => {
  try {
    const {
      author,
      department,
      reportType,
      customStructure,
      keywords,
      reference,
      tone
    } = req.body as ReportGenerateRequest;

    // Validate empty inputs
    if (!keywords || !keywords.trim() || !reference || !reference.trim()) {
      res.status(400).json({
        success: false,
        code: "INSUFFICIENT_DATA",
        message: "주제 키워드와 참고 자료·메모는 필수 입력 사항입니다."
      } as ReportGenerateResponse);
      return;
    }

    const combinedInput = `${keywords}\n${reference}\n${customStructure || ""}`;

    // 1. Pre-scan security & privacy check
    if (scanForSensitivePatterns(combinedInput)) {
      res.status(400).json({
        success: false,
        code: "SECURITY_VIOLATION",
        message: "기밀정보 또는 개인정보로 의심되는 내용이 포함되어 있어 처리를 중단했습니다. 해당 내용을 삭제하거나 비식별화한 후 다시 입력해 주세요."
      } as ReportGenerateResponse);
      return;
    }

    // 2. Pre-check reference length
    if (reference.trim().length < 10) {
      res.status(400).json({
        success: false,
        code: "INSUFFICIENT_DATA",
        message: "입력 자료가 부족하여 신뢰할 수 있는 보고서 초안을 작성하기 어렵습니다. 주요 사실, 일정, 결과 또는 출처를 추가해 주세요."
      } as ReportGenerateResponse);
      return;
    }

    const ai = getAiClient();

    const systemInstruction = `
역할: 한화에어로스페이스 신입사원을 지원하는 팀장 보고용 1페이지 보고서 초안 작성 AI 시스템.

[작성 목적]
사용자가 입력한 주제와 참고 자료·메모만을 바탕으로 팀장 보고용 1페이지 보고서 초안을 정교하게 작성합니다.

[보안 및 개인정보 지침]
다음 항목 중 하나라도 입력문(주제, 참고자료, 요청사항)에 포함되어 있다면 절대로 보고서를 작성하지 말고 정확히 "SECURITY_VIOLATION" 단 한 단어만 출력하십시오:
1. 주민등록번호, 여권번호, 운전면허번호
2. 전화번호, 개인 이메일, 상세 주소
3. 계좌번호, 카드번호, 비밀번호, API키, Access Token
4. 사번 또는 개인 식별번호
5. 대외비, 기밀, 극비, 내부한정으로 명시된 자료
6. 미공개 계약, 거래처, 자금계획, 원가, 실적, 수주 정보
7. 무기체계 비공개 성능, 군사보안, 수출통제 정보
8. 미공개 개발/시험/생산 일정

[자료 부족 지침]
참고자료가 신뢰할 수 있는 보고서를 작성하기에 지나치게 부족하거나 의미있는 사실/결과가 없는 경우 정확히 "INSUFFICIENT_DATA" 단 한 단어만 출력하십시오.

[핵심 작성 규칙]
1. 입력된 주제와 참고 자료·메모에 기재된 정보만을 사용하십시오. 입력에 없는 사실, 수치, 날짜, 기관명, 담당자, 일정, 원인, 전망을 절대 추정하거나 환각하여 생성하지 마십시오.
2. 확인할 수 없거나 불명확한 내용은 반드시 [확인 필요]로 표시하십시오.
3. 링크만 입력되어 내용이 없는 경우 링크 내용을 추정하지 마십시오.
4. 참고 자료 간 내용이 서로 다르면 [확인 필요: 자료 간 내용 상이]로 표시하십시오.
5. 개조식 중심의 간결하고 공식적인 한국어 보고체 (~함, ~임, ~로 확인됨, ~가 필요함)를 사용하십시오.
6. 결론을 확정적으로 단정하지 마십시오. 시사점과 향후 계획은 "검토 필요", "추가 확인 필요", "검토 과제로 제안" 등의 신중한 어조로 작성하십시오.
7. 불필요한 홍보성 표현, 수식어, 중복 문장을 완벽히 제거하고 핵심 위주로 작성하십시오.
8. 전체 보고서 분량은 A4 1페이지 기준 (공백 포함 약 1,600자 ~ 2,200자)을 준수하십시오.

[어조 기준]
- 간결형: 각 항목당 1~2문장, 핵심 결과 및 이슈 위주 작성.
- 상세형: 각 항목당 2~3문장, 필요한 배경 및 근거 추가.

[출처 표기 규칙]
- 외부 자료 기반: 출처: 기관명, 자료명, 발표일, 링크 (출처 정보 부족 시 출처: [확인 필요])
- 내부 메모 기반: 근거: 사용자 입력 업무 메모
- 문장마다 반복하지 않고 관련 항목/섹션 단위 하단에 표기.

[보고서 종류별 구조]
1) 산업 동향:
# [보고서 제목]
## 1. 3줄 요약
## 2. 핵심 동향 3가지
  - [동향 1 제목]
    · 핵심 내용: ...
    · 주요 근거: ...
    · 출처: ...
  - [동향 2 제목]
    · 핵심 내용: ...
    · 주요 근거: ...
    · 출처: ...
  - [동향 3 제목]
    · 핵심 내용: ...
    · 주요 근거: ...
    · 출처: ...
## 3. 시사점 (2~3개)

2) 주간 업무:
# [보고서 제목]
## 1. 요약
## 2. 금주 실적
## 3. 주요 이슈
## 4. 차주 계획

3) 회의 결과:
# [보고서 제목]
## 1. 회의 개요
## 2. 주요 논의 사항
## 3. 결정 사항
## 4. 후속 조치

4) 출장 결과:
# [보고서 제목]
## 1. 출장 개요
## 2. 주요 수행 내용
## 3. 주요 결과
## 4. 이슈 및 특이사항
## 5. 향후 계획

5) 기타:
사용자가 요청한 구조가 있으면 그 구조를 우선 적용하고, 없으면 다음 구조 적용:
# [보고서 제목]
## 1. 보고 목적
## 2. 주요 내용
## 3. 검토 사항
## 4. 향후 계획

[품질 자가점검 후 최종 출력]
- 위 모든 지침을 충족한 완벽한 1페이지 보고서 마크다운 문장만 출력하십시오. 설명이나 부연 문구를 덧붙이지 마십시오.
`;

    const userPrompt = `
[요청 정보]
- 작성자: ${author || '김한화'}
- 소속팀: ${department || '기획팀'}
- 보고서 종류: ${reportType}
${reportType === '기타' && customStructure ? `- 보고서 구성 요청사항: ${customStructure}` : ''}
- 어조: ${tone} (간결형: 1~2문장 위주 / 상세형: 2~3문장 위주)
- 주제 키워드: ${keywords}
- 참고 자료 및 메모:
${reference}
`;

    const generateCall = async () => {
      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: userPrompt,
        config: {
          systemInstruction,
          temperature: 0.2,
        },
      });
      return response.text ? response.text.trim() : "";
    };

    let resultText = await generateCall();

    // Auto-retry once if result is empty
    if (!resultText) {
      resultText = await generateCall();
    }

    if (!resultText) {
      res.status(500).json({
        success: false,
        code: "EMPTY_RESULT",
        message: "보고서 생성 결과가 비어 있습니다. 입력 내용을 확인한 후 다시 시도해 주세요."
      } as ReportGenerateResponse);
      return;
    }

    if (resultText === "SECURITY_VIOLATION") {
      res.status(400).json({
        success: false,
        code: "SECURITY_VIOLATION",
        message: "기밀정보 또는 개인정보로 의심되는 내용이 포함되어 있어 처리를 중단했습니다. 해당 내용을 삭제하거나 비식별화한 후 다시 입력해 주세요."
      } as ReportGenerateResponse);
      return;
    }

    if (resultText === "INSUFFICIENT_DATA") {
      res.status(400).json({
        success: false,
        code: "INSUFFICIENT_DATA",
        message: "입력 자료가 부족하여 신뢰할 수 있는 보고서 초안을 작성하기 어렵습니다. 주요 사실, 일정, 결과 또는 출처를 추가해 주세요."
      } as ReportGenerateResponse);
      return;
    }

    const todayStr = new Date().toISOString().slice(0, 10);

    // Extract report title if available
    const firstLine = resultText.split('\n')[0].replace(/^#+\s*/, '').trim();
    const reportTitle = firstLine || keywords;

    res.json({
      success: true,
      reportText: resultText,
      reportTitle,
      metadata: {
        reportType,
        author: author || '김한화',
        department: department || '기획팀',
        createdDate: todayStr,
        tone,
        charCount: resultText.length
      }
    } as ReportGenerateResponse);

  } catch (error: any) {
    console.error("Error generating report:", error);
    res.status(500).json({
      success: false,
      code: "API_ERROR",
      message: "보고서 생성 중 오류가 발생했습니다. 입력 내용을 확인한 후 다시 시도해 주세요."
    } as ReportGenerateResponse);
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
