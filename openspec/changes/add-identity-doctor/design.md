# 설계 문서: Identity Doctor

## 아키텍처 개요

Identity Doctor는 모듈화되고 확장 가능한 진단 시스템입니다. 핵심 원칙:
1. **확장 가능성**: 새로운 CLI 및 체크를 쉽게 추가
2. **독립성**: 각 체크는 다른 체크에 의존하지 않음
3. **안전성**: 외부 CLI 실행 시 타임아웃 및 에러 처리
4. **사용자 친화성**: 명확한 결과 표시와 실행 가능한 가이드

## 시스템 구성도

```mermaid
graph TB
    subgraph "VS Code Extension"
        CMD[Command: diagnose]
        STATUS[Status Bar Item]
        OUTPUT[Output Channel]
        NOTIF[Notification]
    end
    
    subgraph "Doctor Service Layer"
        DOCTOR[DoctorService]
        PRESENTER[ResultPresenter]
        GUIDE[ActionGuide]
    end
    
    subgraph "CLI Detection Layer"
        REGISTRY[DetectorRegistry]
        GIT[GitDetector]
        VERCEL[VercelDetector]
        GH[GitHubDetector]
        EXEC[CLIExecutor]
    end
    
    subgraph "Check Layer"
        BASE[BaseCheck]
        CHECK1[GitIdentityCheck]
        CHECK2[GitRemoteCheck]
        CHECK5[VercelAuthCheck]
        CHECK6[DeployEligibilityCheck]
    end
    
    CMD --> DOCTOR
    STATUS --> DOCTOR
    DOCTOR --> REGISTRY
    REGISTRY --> GIT
    REGISTRY --> VERCEL
    REGISTRY --> GH
    GIT --> EXEC
    VERCEL --> EXEC
    GH --> EXEC
    
    DOCTOR --> CHECK1
    DOCTOR --> CHECK2
    DOCTOR --> CHECK5
    DOCTOR --> CHECK6
    
    CHECK1 --> BASE
    CHECK2 --> BASE
    CHECK5 --> BASE
    CHECK6 --> BASE
    
    DOCTOR --> PRESENTER
    PRESENTER --> OUTPUT
    PRESENTER --> NOTIF
    
    DOCTOR --> GUIDE
    GUIDE --> EXEC
```

## 핵심 컴포넌트

### 1. CLI Executor
**목적**: 외부 CLI를 안전하게 실행

**인터페이스**:
```typescript
interface CLIExecutor {
  execute(command: string, args: string[], options?: ExecuteOptions): Promise<ExecuteResult>;
}

interface ExecuteOptions {
  timeout?: number;
  cwd?: string;
}

interface ExecuteResult {
  stdout: string;
  stderr: string;
  exitCode: number;
  error?: Error;
}
```

**주요 기능**:
- 타임아웃 설정 (기본 5초)
- 에러 캡처 및 변환
- stdout/stderr 분리 수집

### 2. CLI Detector
**목적**: 각 CLI의 존재 및 버전 감지

**인터페이스**:
```typescript
interface CLIDetector {
  readonly name: string;
  readonly isRequired: boolean;
  detect(): Promise<CLIInfo | null>;
}

interface CLIInfo {
  name: string;
  version: string;
  path: string;
  isInstalled: boolean;
}
```

**구현**:
- `GitDetector`: Git CLI (필수)
- `VercelDetector`: Vercel CLI (선택)
- `GitHubDetector`: GitHub CLI (선택)

**감지 로직**:
1. `which <cli>` 또는 `<cli> --version` 실행
2. 성공 시 버전 파싱 및 경로 반환
3. 실패 시 `null` 반환 (설치되지 않음)

### 3. Detector Registry
**목적**: 모든 CLI Detector 관리

**책임**:
- Detector 등록
- 순차/병렬 감지 실행
- 필수 CLI 누락 시 조기 종료

**API**:
```typescript
class DetectorRegistry {
  register(detector: CLIDetector): void;
  detectAll(): Promise<Map<string, CLIInfo>>;
  isRequired(name: string): boolean;
}
```

### 4. Base Check
**목적**: 모든 체크의 기본 인터페이스

**인터페이스**:
```typescript
abstract class BaseCheck {
  abstract id: string;
  abstract name: string;
  abstract description: string;
  
  abstract run(context: CheckContext): Promise<CheckResult>;
  
  protected getDependencies(): string[] {
    return [];
  }
}

interface CheckContext {
  workspaceRoot: string;
  cliInfo: Map<string, CLIInfo>;
  executor: CLIExecutor;
}

interface CheckResult {
  checkId: string;
  status: 'PASS' | 'FAIL' | 'WARN' | 'INFO' | 'SKIP';
  title: string;
  message: string;
  details?: Record<string, any>;
  suggestedActions?: Action[];
}

interface Action {
  label: string;
  command: string;
  args: string[];
  description: string;
}
```

### 5. Individual Checks

#### Check-01: Git Identity Check
**의존성**: Git CLI

**로직**:
1. `git config user.name` 실행
2. `git config user.email` 실행
3. (선택) GitHub CLI로 현재 계정 확인 (`gh auth status`)
4. 이메일 일치 여부 판단

**결과**:
- PASS: 이메일 일치
- FAIL: 이메일 불일치 또는 미설정
- INFO: GitHub CLI 없어 비교 불가

#### Check-02: Git Remote Check
**의존성**: Git CLI

**로직**:
1. `git remote -v` 실행
2. origin remote 파싱
3. SSH (`git@github.com:`) vs HTTPS (`https://github.com/`) 감지
4. Repository 소유자 추출

**결과**:
- PASS: Remote 설정 확인
- WARN: Push 권한 추론 불가
- FAIL: Remote 미설정

#### Check-05: Vercel Auth Check
**의존성**: Vercel CLI

**로직**:
1. `vercel whoami` 실행하여 현재 로그인 계정 확인
2. `.vercel/project.json` 파일 읽기
3. `projectId`, `orgId` 추출
4. (선택) `vercel project ls`로 프로젝트 소유자 확인
5. 계정 일치 여부 판단

**결과**:
- PASS: 계정 일치
- FAIL: 계정 불일치
- SKIP: Vercel CLI 미설치 또는 `.vercel` 폴더 없음
- WARN: 로그인되지 않음

#### Check-06: Deploy Eligibility Check
**의존성**: 모든 이전 체크

**로직**:
1. 모든 체크 결과 수집
2. FAIL이 하나라도 있으면 BLOCK
3. WARN만 있으면 WARN
4. 모두 PASS면 PASS

**결과**:
- PASS: 배포 가능
- WARN: 주의 필요
- BLOCK: 배포 불가

### 6. Doctor Service
**목적**: 전체 진단 프로세스 오케스트레이션

**플로우**:
```mermaid
sequenceDiagram
    participant User
    participant DoctorService
    participant DetectorRegistry
    participant Checks
    participant ResultPresenter
    participant ActionGuide
    
    User->>DoctorService: diagnose()
    DoctorService->>DetectorRegistry: detectAll()
    DetectorRegistry-->>DoctorService: CLIInfo Map
    
    alt Required CLI missing
        DoctorService->>ResultPresenter: showError()
        ResultPresenter->>User: Notification
    else All required CLI present
        DoctorService->>Checks: run(context)
        Checks-->>DoctorService: CheckResult[]
        DoctorService->>ResultPresenter: present(results)
        ResultPresenter->>User: Notification + Output
        
        alt Has failures
            DoctorService->>ActionGuide: suggestActions(results)
            ActionGuide->>User: Quick Pick
            User->>ActionGuide: Confirm action
            ActionGuide->>User: Execute in terminal
        end
    end
```

**책임**:
- CLI 감지 조율
- 체크 순서 관리 (의존성 고려)
- 결과 집계
- Presenter 및 Guide 호출

### 7. Result Presenter
**목적**: 진단 결과를 사용자에게 표시

**출력 형태**:

**Notification**:
```
✔ Identity Doctor: 2 passed, 1 warning
⚠ Identity Doctor: Issues found (1 failed, 2 warnings)
❌ Identity Doctor: Auto deploy blocked (3 failures)
```

**Output Channel**:
```
=== Identity Doctor Diagnosis Report ===
Timestamp: 2025-12-17 14:30:00

[CLI Detection]
✔ Git CLI (v2.42.0)
✔ Vercel CLI (v33.0.1)
✗ GitHub CLI (not installed)

[Checks]
✔ PASS | Git Identity Check
  ├─ Name: Hong Gildong
  └─ Email: hong@example.com

❌ FAIL | Vercel Auth Check
  ├─ Current: personal-account
  ├─ Expected: company-team
  └─ Impact: Auto deploy will not trigger

✔ PASS | Git Remote Check
  └─ Origin: git@github.com:company/project.git

⚠ WARN | Deploy Eligibility Check
  └─ Issues found - review above

[Suggested Actions]
1. Fix Vercel auth: vercel login
2. Switch Vercel scope: vercel link

=== End of Report ===
```

### 8. Action Guide
**목적**: 문제 해결을 위한 인터랙티브 가이드

**플로우**:
1. 실패한 체크의 `suggestedActions` 수집
2. Quick Pick으로 액션 목록 표시
3. 사용자가 액션 선택
4. 확인 메시지: "Run command: vercel login?"
5. 확인 시 터미널에서 명령어 실행
6. 재진단 제안

**예시 액션**:
```typescript
{
  label: "Fix Vercel authentication",
  command: "vercel",
  args: ["login"],
  description: "Log in to the correct Vercel account"
}
```

## 에러 처리 전략

### CLI 실행 실패
- 타임아웃: 5초 후 종료, SKIP 상태로 처리
- Command not found: CLI 미설치로 판단, 해당 체크 SKIP
- Exit code != 0: stderr 로깅, 체크 결과에 반영

### 파일 읽기 실패
- `.vercel/project.json` 없음: Vercel 프로젝트 아님, SKIP
- 파싱 오류: WARN 상태, 에러 메시지 포함

### 권한 오류
- Git config 읽기 실패: WARN
- Vercel 명령어 권한 오류: FAIL + 재로그인 제안

## 성능 고려사항

### 병렬 처리
- CLI 감지는 병렬 실행 (Promise.all)
- 체크는 의존성이 없으면 병렬 실행 가능
- 전체 진단 시간 목표: < 5초

### 캐싱 (향후)
- CLI 버전 정보 캐싱 (세션 동안)
- Git config 캐싱 (변경 감지 시 무효화)

## 확장 가능성

### 새로운 CLI 추가
1. `src/cli/<name>-detector.ts` 생성
2. `CLIDetector` 인터페이스 구현
3. Registry에 등록

### 새로운 체크 추가
1. `src/checks/<name>-check.ts` 생성
2. `BaseCheck` 상속
3. `run()` 메서드 구현
4. DoctorService에 등록

### 새로운 출력 형태 추가
1. `ResultPresenter`에 메서드 추가
2. 예: WebView, 파일 출력, 원격 로깅

## 보안 고려사항

- CLI 명령어는 사용자 입력 없이 하드코딩된 것만 실행
- 민감 정보 (토큰, 비밀번호)는 로깅하지 않음
- `.vercel/project.json`에서 민감 정보 필터링
- 터미널 명령어 실행은 사용자 명시적 확인 필요

## 테스트 전략

### 단위 테스트
- 각 Detector 단위 테스트 (Mock CLI 응답)
- 각 Check 단위 테스트 (Mock context)
- CLIExecutor 테스트 (타임아웃, 에러 처리)

### 통합 테스트
- 전체 진단 플로우 테스트
- 다양한 시나리오 (성공, 실패, 부분 실패)
- CLI 없는 환경 테스트

### 수동 테스트
- 실제 Git/Vercel/GitHub 환경에서 테스트
- Edge case 검증 (권한 오류, 네트워크 오류 등)
