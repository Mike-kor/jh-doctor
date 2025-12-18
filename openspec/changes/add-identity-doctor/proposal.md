# Proposal: Identity Doctor 진단 시스템 추가

## 개요
VSCode + Next.js + GitHub + Vercel + Copilot 환경에서 발생하는 "계정/아이덴티티 불일치로 인한 자동 배포 실패" 문제를 사전에 탐지하고 진단하는 도구를 구현합니다.

## 동기 (Motivation)
개발 초기 세팅에서 다음과 같은 문제가 반복적으로 발생합니다:

- Git 커밋은 성공하지만 자동 배포가 트리거되지 않음
- Vercel CLI 로그인되어 있으나 deploy 권한 오류 발생
- GitHub Action은 실행되나 Vercel에서 빌드가 생성되지 않음
- 여러 계정 간 혼선으로 원인 파악이 어려움

핵심 문제는 "단일 사용자"가 아니라 "다중 Identity"가 관여한다는 점입니다.

## 목표 (Goals)
1. 로컬 개발 환경에서 Identity 불일치 사전 탐지
2. Git / GitHub / Vercel 계정 상태 자동 점검
3. 자동 배포 실패 가능성 경고
4. 문제 해결을 위한 가이드 제공 및 반자동 수정 지원

## 비목표 (Non-Goals)
- 조직 권한 변경 자동화
- SSO / 기업 보안 정책 우회
- 실제 배포 실행 대행
- GitHub Actions 내부 실행 (로컬 환경만 대상)

## 제안 내용

### Phase 1: MVP (이번 제안 범위)

#### 1. CLI 감지 시스템
- 확장 가능한 CLI 감지 아키텍처
- Vercel CLI 감지 (`vercel --version`)
- GitHub CLI 감지 (`gh --version`)
- Git CLI 감지 (필수)
- 설치되지 않은 CLI는 진단 스킵

#### 2. Identity 진단 체크
**Check-01: Git Commit Identity Check**
- `git config user.name`, `git config user.email` 확인
- 커밋 이메일과 GitHub 계정 이메일 일치 여부 검증

**Check-02: Git Remote Auth Check**
- `git remote -v` 분석 (SSH vs HTTPS)
- Push 권한 확인

**Check-05: Vercel CLI Auth Check**
- `vercel whoami` 실행하여 현재 로그인 계정 확인
- `.vercel/project.json`에서 Project Owner 확인
- 계정 불일치 여부 검증

**Check-06: Auto Deploy Eligibility Check**
- 모든 체크 결과 종합 판단
- 배포 가능 여부 최종 판정

#### 3. UX/UI
- **실행 방식**:
  - VS Code 명령어: `Identity Doctor: Run Diagnosis`
  - 상태 바 아이템 클릭
  
- **결과 표시**:
  - Notification으로 요약 결과 표시
  - Output Panel에 상세 진단 결과 출력
  - 체크별 상태: ✔ PASS / ❌ FAIL / ⚠ WARN / ℹ INFO

#### 4. 조치 가이드 (Guided Actions)
- 문제 발견 시 해결 명령어 제시
- 사용자에게 명령어 실행 여부 확인
- 확인 시 터미널에서 직접 실행
- 예: `vercel login`, `git config user.email "..."`

### Phase 2: 향후 확장 (이번 범위 외)
- VSCode GitHub 계정 확인 (Check-03)
- Copilot 계정 확인 (Check-04)
- 자동 실행 (프로젝트 열 때 자동 진단)
- WebView 기반 시각화
- CI 환경 Identity 검사
- 배포 실패 로그 자동 연관 분석

## 기술적 결정 사항

### 아키텍처
```mermaid
graph TD
    A[Extension Activation] --> B[Status Bar Item]
    A --> C[Command Registration]
    B --> D[Doctor Service]
    C --> D
    D --> E[CLI Detector]
    D --> F[Check Runner]
    E --> G[Git CLI]
    E --> H[Vercel CLI]
    E --> I[GitHub CLI]
    F --> J[Git Identity Check]
    F --> K[Vercel Auth Check]
    F --> L[Deploy Eligibility Check]
    F --> M[Results Presenter]
    M --> N[Notification]
    M --> O[Output Channel]
    M --> P[Action Guide]
```

### 확장 가능성
- **CLI Detector**: 인터페이스 기반으로 새로운 CLI 쉽게 추가 가능
- **Check System**: 각 체크는 독립적 모듈로 구현
- **Result Handler**: 체크 결과를 다양한 형태로 출력 가능

### 외부 의존성
- Node.js `child_process`로 CLI 실행
- VS Code API (commands, window, StatusBarItem, OutputChannel)
- 파일 시스템 접근 (`.vercel/project.json` 등)

## 영향 범위
- **새로운 파일 추가**:
  - `src/doctor/` 디렉터리 (모든 진단 로직)
  - `src/cli/` 디렉터리 (CLI 감지 로직)
  - `src/checks/` 디렉터리 (개별 체크 구현)
  
- **기존 파일 수정**:
  - `src/extension.ts`: 새 명령어 및 상태 바 등록
  - `package.json`: 명령어 contributes 추가

## 위험 및 완화 전략
- **위험**: CLI 실행 타임아웃 또는 실패
  - **완화**: 적절한 타임아웃 설정, 에러 핸들링
  
- **위험**: 다양한 Git 설정 환경 (global vs local vs worktree)
  - **완화**: 우선순위대로 체크 (local → global)
  
- **위험**: Vercel 프로젝트가 아닌 경우
  - **완화**: `.vercel` 폴더 없으면 Vercel 체크 스킵

## 성공 지표
- 사용자가 배포 실패 전에 Identity 불일치를 발견
- 명확한 해결 방법 제시로 문제 해결 시간 단축
- 확장 가능한 아키텍처로 향후 체크 추가 용이

## 다음 단계
1. 이 제안서 검토 및 승인
2. `tasks.md`에 따라 순차적 구현
3. 각 체크별 단위 테스트 작성
4. 통합 테스트 및 수동 QA
5. 문서화 및 배포
