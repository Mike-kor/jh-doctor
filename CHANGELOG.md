# Change Log

All notable changes to the "jh-doctor" extension will be documented in this file.

## [0.1.0] - 2025-12-17

### Added
- **Identity Doctor 진단 시스템**: 개발 환경의 계정/인증 불일치 문제 사전 진단
- **Git Identity 체크**: Git user.name과 user.email 확인
- **Git Remote 체크**: Remote 설정 및 인증 방식(SSH/HTTPS) 확인
- **Vercel Auth 체크**: Vercel CLI 로그인 상태 및 프로젝트 소유자 확인
- **배포 가능 여부 판정**: 모든 체크 결과를 종합하여 자동 배포 가능 여부 판단
- **CLI 자동 감지**: Git, Vercel CLI, GitHub CLI 자동 감지
- **확장 가능한 아키텍처**: 새로운 CLI와 체크를 쉽게 추가 가능
- **인터랙티브 문제 해결**: Quick Pick으로 해결 방법 선택 및 명령어 실행
- **상태 바 통합**: 좌측 하단 상태 바에서 진단 실행
- **Output Channel**: 상세 진단 결과 표시
- **Notification**: 진단 요약 결과 표시

### Technical
- TypeScript 기반 구현
- Webpack 번들링
- ESLint 규칙 준수
- Strict TypeScript 모드