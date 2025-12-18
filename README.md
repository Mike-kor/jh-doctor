# Identity Doctor

**Identity Doctor**는 개발 환경에서 발생하는 계정/인증 불일치 문제를 사전에 진단하고 해결 방법을 제시하는 VS Code 확장 프로그램입니다.

## 🎯 주요 기능

### 자동 Identity 진단
- **Git Identity 체크**: Git 사용자 이름과 이메일 확인
- **Git Remote 체크**: Remote 설정 및 인증 방식 확인 (SSH/HTTPS)
- **Vercel Auth 체크**: Vercel CLI 로그인 상태 및 프로젝트 소유자 확인
- **배포 가능 여부 종합 판정**: 모든 체크 결과를 종합하여 자동 배포 가능 여부 판단

### CLI 자동 감지
확장 가능한 CLI 감지 시스템으로 다음 CLI를 자동으로 감지합니다:
- **Git** (필수): 버전 관리
- **Vercel CLI** (선택): Vercel 배포 확인
- **GitHub CLI** (선택): GitHub 계정 비교

### 인터랙티브 문제 해결
- 발견된 문제에 대한 해결 방법 제시
- 명령어 직접 실행 지원 (사용자 확인 후)
- 재진단 기능

## 🚀 사용 방법

### 1. 명령어로 실행
1. `Ctrl+Shift+P` (또는 `Cmd+Shift+P`)를 눌러 명령 팔레트 열기
2. `Identity Doctor: Run Diagnosis` 입력 및 실행

### 2. 상태 바에서 실행
- 좌측 하단 상태 바의 `$(pulse) Identity Doctor` 클릭

### 3. 결과 확인
- **Notification**: 요약 결과 표시
- **Output Channel**: 상세 진단 결과 ("Identity Doctor" 채널)

## 📋 요구 사항

### 필수
- **Git**: 버전 관리를 위해 필수
- **VS Code**: v1.107.0 이상

### 선택 (해당 기능 사용 시)
- **Vercel CLI**: Vercel 배포 확인을 위해 필요
- **GitHub CLI**: GitHub 계정 비교를 위해 권장

## 🔍 진단 예시

```
=== Identity Doctor Diagnosis Report ===
Timestamp: 2025-12-17 14:30:00

[CLI Detection]
✔ Git CLI (v2.42.0)
✔ Vercel CLI (v33.0.1)
⊝ GitHub CLI (not installed)

[Checks]
✔ PASS | Git Identity Check
  └─ Git Identity가 올바르게 설정되어 있습니다
  ├─ userName: Hong Gildong
  └─ userEmail: hong@example.com

❌ FAIL | Vercel Auth Check
  └─ Vercel에 로그인되지 않았습니다

✔ PASS | Git Remote Check
  └─ Git remote가 올바르게 설정되어 있습니다 (SSH)

⚠ WARN | Deploy Eligibility Check
  └─ 주의가 필요합니다

[Suggested Actions]
1. Vercel 로그인
   Command: vercel login
   Vercel에 로그인합니다
```

## 🛠 문제 해결

### Git이 설치되지 않은 경우
```bash
# macOS (Homebrew)
brew install git

# Ubuntu/Debian
sudo apt-get install git

# Windows (Git for Windows)
# https://git-scm.com/download/win
```

### Vercel CLI 설치 (선택)
```bash
npm install -g vercel
```

### GitHub CLI 설치 (선택)
```bash
# macOS (Homebrew)
brew install gh

# Ubuntu/Debian  
curl -fsSL https://cli.github.com/packages/githubcli-archive-keyring.gpg | sudo dd of=/usr/share/keyrings/githubcli-archive-keyring.gpg
echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/githubcli-archive-keyring.gpg] https://cli.github.com/packages stable main" | sudo tee /etc/apt/sources.list.d/github-cli.list > /dev/null
sudo apt update
sudo apt install gh

# Windows (WinGet)
winget install --id GitHub.cli
```

## 📝 알려진 이슈

현재 알려진 주요 이슈는 없습니다.

## 🔄 릴리스 노트

### 0.1.0 (2025-12-17)

**초기 릴리스**
- Git Identity 체크 기능
- Git Remote 체크 기능
- Vercel Auth 체크 기능
- 배포 가능 여부 종합 판정
- CLI 자동 감지 시스템
- 인터랙티브 문제 해결 가이드
- 상태 바 통합
- Output Channel 상세 리포트

## 📄 라이선스

이 프로젝트의 라이선스는 별도로 명시되지 않았습니다.

## 🤝 기여

버그 리포트와 기능 제안은 언제나 환영합니다!

---

**즐거운 개발 되세요!** 🎉
