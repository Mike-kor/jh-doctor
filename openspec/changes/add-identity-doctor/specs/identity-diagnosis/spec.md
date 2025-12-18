# Spec: Identity Diagnosis (identity-diagnosis)

## 개요
개발자의 로컬 환경에서 Git, GitHub, Vercel 등의 계정/인증 정보를 진단하여 자동 배포 실패 가능성을 사전에 탐지하는 기능입니다.

## ADDED Requirements

### Requirement: ID-DIAG-001 - Git Identity 확인
시스템은 사용자의 Git 커밋 Identity를 확인하고 GitHub 계정과의 일치 여부를 검증해야 합니다(MUST).

#### Scenario: Git config에서 user.name과 user.email 조회
- **Given**: Git이 설치되어 있고 사용자가 진단을 실행할 때
- **When**: Git Identity 체크가 실행되면
- **Then**: `git config user.name`과 `git config user.email`을 실행하여 값을 조회합니다
- **And**: 값이 설정되지 않은 경우 FAIL 상태로 보고합니다
- **And**: 값이 설정된 경우 PASS 상태로 보고합니다

#### Scenario: GitHub CLI로 현재 인증 계정 확인 (선택)
- **Given**: GitHub CLI가 설치되어 있을 때
- **When**: Git Identity 체크가 실행되면
- **Then**: `gh auth status`를 실행하여 현재 로그인된 계정을 확인합니다
- **And**: Git config의 이메일과 GitHub 계정을 비교합니다
- **And**: 불일치 시 FAIL 상태로 보고하고 suggestedAction을 제공합니다

#### Scenario: GitHub CLI가 없는 경우
- **Given**: GitHub CLI가 설치되지 않았을 때
- **When**: Git Identity 체크가 실행되면
- **Then**: Git config 정보만 표시하고 INFO 상태로 보고합니다

---

### Requirement: ID-DIAG-002 - Git Remote 인증 확인
시스템은 Git remote 설정과 Push 권한을 확인해야 합니다(MUST).

#### Scenario: Git remote origin 확인
- **Given**: Git 저장소가 초기화되어 있을 때
- **When**: Git Remote 체크가 실행되면
- **Then**: `git remote -v`를 실행하여 origin remote를 조회합니다
- **And**: SSH 또는 HTTPS 방식을 감지합니다
- **And**: 저장소 소유자 정보를 추출합니다

#### Scenario: Remote가 설정되지 않은 경우
- **Given**: Git remote가 설정되지 않았을 때
- **When**: Git Remote 체크가 실행되면
- **Then**: FAIL 상태로 보고하고 remote 설정 가이드를 제공합니다

#### Scenario: SSH 키 기반 인증
- **Given**: Remote가 SSH 형식(`git@github.com:`)일 때
- **When**: Git Remote 체크가 실행되면
- **Then**: SSH 방식임을 표시하고 PASS 상태로 보고합니다

---

### Requirement: ID-DIAG-003 - Vercel CLI 인증 확인
시스템은 Vercel CLI의 로그인 상태와 프로젝트 소유자를 확인해야 합니다(MUST).

#### Scenario: Vercel CLI 로그인 확인
- **Given**: Vercel CLI가 설치되어 있을 때
- **When**: Vercel Auth 체크가 실행되면
- **Then**: `vercel whoami`를 실행하여 현재 로그인 계정을 확인합니다
- **And**: 로그인되지 않은 경우 WARN 상태로 보고하고 로그인 가이드를 제공합니다
- **And**: 로그인된 경우 계정 정보를 표시합니다

#### Scenario: Vercel 프로젝트 소유자 확인
- **Given**: `.vercel/project.json` 파일이 존재할 때
- **When**: Vercel Auth 체크가 실행되면
- **Then**: 파일을 읽고 `orgId`와 `projectId`를 추출합니다
- **And**: 현재 로그인 계정과 프로젝트 소유자를 비교합니다
- **And**: 불일치 시 FAIL 상태로 보고하고 계정 전환 가이드를 제공합니다
- **And**: 일치 시 PASS 상태로 보고합니다

#### Scenario: Vercel 프로젝트가 아닌 경우
- **Given**: `.vercel` 폴더가 존재하지 않을 때
- **When**: Vercel Auth 체크가 실행되면
- **Then**: SKIP 상태로 보고하고 "Vercel 프로젝트 아님" 메시지를 표시합니다

#### Scenario: Vercel CLI가 설치되지 않은 경우
- **Given**: Vercel CLI가 설치되지 않았을 때
- **When**: Vercel Auth 체크가 실행되면
- **Then**: SKIP 상태로 보고하고 진단을 건너뜁니다

---

### Requirement: ID-DIAG-004 - 자동 배포 가능 여부 종합 판정
시스템은 모든 체크 결과를 종합하여 자동 배포 가능 여부를 판단해야 합니다(MUST).

#### Scenario: 모든 체크 통과 시
- **Given**: 모든 필수 체크가 PASS 상태일 때
- **When**: Deploy Eligibility 체크가 실행되면
- **Then**: PASS 상태로 보고하고 "자동 배포 가능" 메시지를 표시합니다

#### Scenario: FAIL이 하나라도 있을 때
- **Given**: 하나 이상의 체크가 FAIL 상태일 때
- **When**: Deploy Eligibility 체크가 실행되면
- **Then**: BLOCK 상태로 보고하고 "자동 배포 차단됨" 메시지를 표시합니다
- **And**: 실패한 체크 목록을 제공합니다

#### Scenario: WARN만 있을 때
- **Given**: FAIL은 없고 WARN만 있을 때
- **When**: Deploy Eligibility 체크가 실행되면
- **Then**: WARN 상태로 보고하고 "주의 필요" 메시지를 표시합니다

---

### Requirement: ID-DIAG-005 - 진단 결과 표시
시스템은 진단 결과를 사용자에게 명확하게 표시해야 합니다(MUST).

#### Scenario: Notification으로 요약 결과 표시
- **Given**: 진단이 완료되었을 때
- **When**: 결과가 생성되면
- **Then**: VS Code Notification으로 요약 결과를 표시합니다
- **And**: 통과/실패/경고/스킵 개수를 포함합니다
- **And**: 상태에 따라 적절한 아이콘(✔ ⚠ ❌)을 표시합니다

#### Scenario: Output Channel에 상세 결과 표시
- **Given**: 진단이 완료되었을 때
- **When**: 결과가 생성되면
- **Then**: "Identity Doctor" Output Channel에 상세 결과를 출력합니다
- **And**: 타임스탬프를 포함합니다
- **And**: CLI 감지 결과를 표시합니다
- **And**: 각 체크별 상태, 메시지, 상세 정보를 표시합니다
- **And**: Suggested Actions가 있으면 목록으로 표시합니다

#### Scenario: 체크 상태 아이콘 표시
- **Given**: 각 체크 결과가 생성될 때
- **When**: Output Channel에 출력되면
- **Then**: PASS는 `✔`, FAIL은 `❌`, WARN은 `⚠`, INFO는 `ℹ`, SKIP은 `⊝`로 표시합니다

---

### Requirement: ID-DIAG-006 - 문제 해결 가이드 제공
시스템은 진단에서 발견된 문제에 대한 해결 방법을 제공해야 합니다(MUST).

#### Scenario: Suggested Actions 제시
- **Given**: 체크가 FAIL 또는 WARN 상태로 완료되었을 때
- **When**: 체크 결과가 생성되면
- **Then**: 문제 해결을 위한 Suggested Actions를 포함합니다
- **And**: 각 Action은 label, command, args, description을 포함합니다

#### Scenario: 사용자에게 액션 실행 확인
- **Given**: Suggested Actions가 있을 때
- **When**: 진단이 완료되면
- **Then**: Quick Pick으로 액션 목록을 표시합니다
- **And**: 사용자가 액션을 선택하면 확인 메시지를 표시합니다
- **And**: 확인 시 터미널에서 명령어를 실행합니다
- **And**: 실행 후 재진단을 제안합니다

#### Scenario: 명령어 실행 거부
- **Given**: 사용자가 액션 실행을 거부했을 때
- **When**: 확인 메시지에서 취소를 선택하면
- **Then**: 명령어를 실행하지 않고 종료합니다
- **And**: "나중에 수동으로 실행 가능" 안내 메시지를 표시합니다
