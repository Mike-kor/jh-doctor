# Spec: CLI Detection (cli-detection)

## 개요
외부 CLI 도구(Git, Vercel, GitHub CLI 등)의 설치 여부와 버전을 감지하고, 확장 가능한 구조로 관리하는 기능입니다.

## ADDED Requirements

### Requirement: CLI-DET-001 - CLI 실행 안전성 보장
시스템은 외부 CLI를 실행할 때 타임아웃, 에러 핸들링 등 안전성을 보장해야 합니다(MUST).

#### Scenario: CLI 명령어 실행 성공
- **Given**: 유효한 CLI 명령어가 주어졌을 때
- **When**: CLIExecutor가 명령어를 실행하면
- **Then**: stdout, stderr, exitCode를 반환합니다
- **And**: 타임아웃 내에 실행이 완료됩니다

#### Scenario: CLI 명령어 타임아웃
- **Given**: CLI 실행이 설정된 타임아웃(기본 5초)을 초과할 때
- **When**: CLIExecutor가 명령어를 실행하면
- **Then**: 프로세스를 강제 종료합니다
- **And**: 타임아웃 에러를 반환합니다
- **And**: 호출자는 SKIP 또는 WARN 상태로 처리할 수 있습니다

#### Scenario: Command not found
- **Given**: 설치되지 않은 CLI를 실행하려 할 때
- **When**: CLIExecutor가 명령어를 실행하면
- **Then**: `ENOENT` 에러를 캡처합니다
- **And**: "Command not found" 메시지와 함께 에러를 반환합니다

#### Scenario: Exit code가 0이 아닌 경우
- **Given**: CLI 실행이 실패로 종료될 때
- **When**: CLIExecutor가 명령어를 실행하면
- **Then**: exitCode와 stderr를 반환합니다
- **And**: 에러 객체를 포함합니다
- **And**: 호출자가 적절히 처리할 수 있도록 합니다

---

### Requirement: CLI-DET-002 - Git CLI 감지
시스템은 Git CLI의 설치 여부와 버전을 감지해야 합니다(MUST).

#### Scenario: Git이 설치되어 있는 경우
- **Given**: Git CLI가 설치되어 있을 때
- **When**: GitDetector가 감지를 실행하면
- **Then**: `git --version`을 실행합니다
- **And**: 버전 정보를 파싱합니다 (예: "git version 2.42.0")
- **And**: `which git` 또는 `where git`으로 경로를 확인합니다
- **And**: CLIInfo 객체를 반환합니다 (name: "git", version, path, isInstalled: true)

#### Scenario: Git이 설치되지 않은 경우
- **Given**: Git CLI가 설치되지 않았을 때
- **When**: GitDetector가 감지를 실행하면
- **Then**: "Command not found" 에러를 감지합니다
- **And**: `null`을 반환합니다

#### Scenario: Git은 필수 CLI
- **Given**: GitDetector가 정의될 때
- **When**: `isRequired` 속성을 확인하면
- **Then**: `true`를 반환합니다
- **And**: Git이 없으면 전체 진단이 중단될 수 있습니다

---

### Requirement: CLI-DET-003 - Vercel CLI 감지
시스템은 Vercel CLI의 설치 여부와 버전을 감지해야 합니다(SHALL).

#### Scenario: Vercel CLI가 설치되어 있는 경우
- **Given**: Vercel CLI가 설치되어 있을 때
- **When**: VercelDetector가 감지를 실행하면
- **Then**: `vercel --version`을 실행합니다
- **And**: 버전 정보를 파싱합니다 (예: "Vercel CLI 33.0.1")
- **And**: CLIInfo 객체를 반환합니다

#### Scenario: Vercel CLI가 설치되지 않은 경우
- **Given**: Vercel CLI가 설치되지 않았을 때
- **When**: VercelDetector가 감지를 실행하면
- **Then**: `null`을 반환합니다
- **And**: Vercel 관련 체크는 SKIP됩니다

#### Scenario: Vercel은 선택적 CLI
- **Given**: VercelDetector가 정의될 때
- **When**: `isRequired` 속성을 확인하면
- **Then**: `false`를 반환합니다
- **And**: 없어도 전체 진단은 계속됩니다

---

### Requirement: CLI-DET-004 - GitHub CLI 감지
시스템은 GitHub CLI의 설치 여부와 버전을 감지해야 합니다(SHALL).

#### Scenario: GitHub CLI가 설치되어 있는 경우
- **Given**: GitHub CLI가 설치되어 있을 때
- **When**: GitHubDetector가 감지를 실행하면
- **Then**: `gh --version`을 실행합니다
- **And**: 버전 정보를 파싱합니다 (예: "gh version 2.40.1")
- **And**: CLIInfo 객체를 반환합니다

#### Scenario: GitHub CLI가 설치되지 않은 경우
- **Given**: GitHub CLI가 설치되지 않았을 때
- **When**: GitHubDetector가 감지를 실행하면
- **Then**: `null`을 반환합니다
- **And**: GitHub 계정 비교는 스킵됩니다

#### Scenario: GitHub CLI는 선택적 CLI
- **Given**: GitHubDetector가 정의될 때
- **When**: `isRequired` 속성을 확인하면
- **Then**: `false`를 반환합니다

---

### Requirement: CLI-DET-005 - CLI Detector 레지스트리
시스템은 모든 CLI Detector를 등록하고 관리해야 합니다(MUST).

#### Scenario: Detector 등록
- **Given**: DetectorRegistry 인스턴스가 생성될 때
- **When**: `register(detector)` 메서드가 호출되면
- **Then**: Detector를 내부 컬렉션에 추가합니다
- **And**: 같은 이름의 Detector가 이미 있으면 덮어씁니다

#### Scenario: 모든 CLI 병렬 감지
- **Given**: 여러 Detector가 등록되어 있을 때
- **When**: `detectAll()` 메서드가 호출되면
- **Then**: 모든 Detector의 `detect()`를 병렬로 실행합니다 (Promise.all)
- **And**: 결과를 Map<string, CLIInfo>로 반환합니다
- **And**: 설치되지 않은 CLI는 Map에 포함하지 않습니다

#### Scenario: 필수 CLI 누락 시 조기 종료
- **Given**: 필수 CLI(Git)가 설치되지 않았을 때
- **When**: `detectAll()` 메서드가 결과를 반환한 후
- **And**: 호출자가 필수 CLI 누락을 확인하면
- **Then**: 전체 진단을 중단하고 에러 메시지를 표시합니다
- **And**: "Git CLI를 설치해주세요" 안내를 제공합니다

---

### Requirement: CLI-DET-006 - 확장 가능한 구조
시스템은 새로운 CLI Detector를 쉽게 추가할 수 있어야 합니다(MUST).

#### Scenario: 새로운 CLI Detector 추가
- **Given**: 새로운 CLI(예: Docker CLI)를 추가하려 할 때
- **When**: `CLIDetector` 인터페이스를 구현한 클래스를 작성하면
- **Then**: `name`, `isRequired`, `detect()` 메서드만 구현하면 됩니다
- **And**: DetectorRegistry에 등록하면 자동으로 감지됩니다
- **And**: 기존 코드 수정 없이 확장 가능합니다

#### Scenario: 버전 파싱 로직의 유연성
- **Given**: CLI마다 버전 출력 형식이 다를 때
- **When**: 각 Detector의 `detect()` 메서드에서
- **Then**: CLI별 맞춤 파싱 로직을 구현할 수 있습니다
- **And**: 공통 파싱 유틸리티를 제공하여 재사용을 권장합니다

---

### Requirement: CLI-DET-007 - 성능 최적화
시스템은 CLI 감지 프로세스가 빠르게 완료되어야 합니다(MUST).

#### Scenario: 병렬 실행으로 시간 단축
- **Given**: 여러 CLI를 감지해야 할 때
- **When**: `detectAll()` 메서드가 실행되면
- **Then**: Promise.all을 사용하여 병렬로 실행합니다
- **And**: 전체 감지 시간은 가장 느린 CLI 하나의 시간과 유사합니다

#### Scenario: 타임아웃으로 무한 대기 방지
- **Given**: CLI 실행이 지연될 때
- **When**: 5초 타임아웃이 경과하면
- **Then**: 해당 CLI 감지를 중단합니다
- **And**: 다른 CLI 감지는 계속 진행합니다
- **And**: 전체 진단이 멈추지 않습니다
