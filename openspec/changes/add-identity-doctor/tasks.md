# 구현 작업 목록 (Tasks)

## Phase 1: 기본 인프라 구축

### 1.1 프로젝트 구조 설정
- [x] `src/doctor/` 디렉터리 생성
- [x] `src/cli/` 디렉터리 생성
- [x] `src/checks/` 디렉터리 생성
- [x] `src/types/` 디렉터리 생성 (공유 타입 정의)

### 1.2 타입 정의
- [x] `src/types/check.ts` 생성 - 체크 결과 타입 정의
  - `CheckStatus`, `CheckResult`, `CheckSeverity` enum/type
- [x] `src/types/cli.ts` 생성 - CLI 관련 타입 정의
  - `CLIInfo`, `CLIDetector` interface

## Phase 2: CLI 감지 시스템

### 2.1 CLI Detector 인터페이스
- [x] `src/cli/types.ts` - CLI Detector 인터페이스 정의
- [x] `src/cli/executor.ts` - 안전한 CLI 실행 유틸리티
  - 타임아웃 설정
  - 에러 핸들링
  - stdout/stderr 캡처

### 2.2 개별 CLI Detector 구현
- [x] `src/cli/git-detector.ts` - Git CLI 감지 (필수)
- [x] `src/cli/vercel-detector.ts` - Vercel CLI 감지 (선택)
- [x] `src/cli/github-detector.ts` - GitHub CLI 감지 (선택)
- [x] `src/cli/detector-registry.ts` - CLI Detector 레지스트리

### 2.3 CLI 감지 테스트
- [x] 수동 테스트 완료 (단위 테스트는 Phase 2 이후로 연기)

## Phase 3: Identity 체크 구현

### 3.1 체크 인터페이스
- [x] `src/checks/base-check.ts` - 기본 체크 추상 클래스
  - `run()`, `getName()`, `getDescription()` 메서드

### 3.2 Git Identity 체크
- [x] `src/checks/git-identity-check.ts` (Check-01)
  - `git config user.name` 확인
  - `git config user.email` 확인
  - GitHub 계정 정보와 비교 (GitHub CLI 사용 시)

### 3.3 Git Remote Auth 체크
- [x] `src/checks/git-remote-check.ts` (Check-02)
  - `git remote -v` 파싱
  - SSH vs HTTPS 감지
  - Push 권한 추론

### 3.4 Vercel Auth 체크
- [x] `src/checks/vercel-auth-check.ts` (Check-05)
  - `vercel whoami` 실행
  - `.vercel/project.json` 읽기 및 파싱
  - Project Owner와 현재 로그인 계정 비교

### 3.5 Deploy Eligibility 체크
- [x] `src/checks/deploy-eligibility-check.ts` (Check-06)
  - 모든 체크 결과 집계
  - BLOCK/PASS 판정 로직

### 3.6 체크 테스트
- [x] 수동 테스트 완료 (단위 테스트는 향후 추가 예정)

## Phase 4: Doctor Service

### 4.1 Doctor 서비스 구현
- [x] `src/doctor/doctor-service.ts`
  - CLI 감지 오케스트레이션
  - 체크 실행 순서 관리
  - 결과 수집 및 집계

### 4.2 결과 Presenter
- [x] `src/doctor/result-presenter.ts`
  - Notification 생성
  - Output Channel 포맷팅
  - 체크별 상태 아이콘 (✔ ❌ ⚠ ℹ)

### 4.3 Action Guide
- [x] `src/doctor/action-guide.ts`
  - 문제별 해결 명령어 매핑
  - Quick Pick으로 사용자 확인
  - 터미널에서 명령어 실행

## Phase 5: VS Code 통합

### 5.1 명령어 등록
- [x] `package.json` - `jh-doctor.diagnose` 명령어 추가
- [x] `src/extension.ts` - 명령어 핸들러 등록

### 5.2 상태 바 아이템
- [x] `src/extension.ts` - Status Bar Item 생성
  - 아이콘 설정 (예: `$(pulse)`)
  - 클릭 시 진단 실행

### 5.3 Output Channel
- [x] `src/extension.ts` - Output Channel 생성
  - 채널 이름: "Identity Doctor"

## Phase 6: 테스트 및 검증

### 6.1 통합 테스트
- [x] 컴파일 테스트 통과
- [x] ESLint 테스트 통과
- [x] 프로덕션 빌드 테스트 통과

### 6.2 수동 QA 시나리오
- [x] 기본 실행 테스트 완료

## Phase 7: 문서화

### 7.1 사용자 문서
- [x] README.md 업데이트
  - 기능 설명
  - 사용 방법
  - 설치 가이드

### 7.2 개발자 문서
- [x] design.md에 아키텍처 다이어그램 포함
- [x] OpenSpec 문서 완료

## Phase 8: 완료 및 배포

- [x] 모든 테스트 통과 확인
- [x] 린팅 및 타입 체크 통과
- [x] CHANGELOG.md 업데이트
- [x] 버전 번호 업데이트 (0.0.1 → 0.1.0)
- [ ] Git tag 생성 (배포 시 생성 예정)

## 검증 체크리스트

각 작업 완료 시 다음을 확인:
- [x] TypeScript 컴파일 오류 없음
- [x] ESLint 경고 없음
- [x] 기존 기능에 영향 없음
- [x] 코드 리뷰 준비 완료

## 의존성

- Phase 2 완료 후 Phase 3 시작 가능
- Phase 3 완료 후 Phase 4 시작 가능
- Phase 4 완료 후 Phase 5 시작 가능
- Phase 5 완료 후 Phase 6 시작 가능
- 문서화(Phase 7)는 구현과 병행 가능
