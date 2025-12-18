# 프로젝트 컨텍스트

## 목적
jh-doctor는 Visual Studio Code 확장 프로그램 프로젝트입니다. 현재 초기 개발 단계(v0.0.1)로, 기본적인 "Hello World" 명령어 구조가 구현되어 있습니다.

## 기술 스택
- **TypeScript** (v5.9.3) - 주요 개발 언어
- **VS Code Extension API** (v1.107.0) - 확장 프로그램 프레임워크
- **Webpack** (v5.103.0) - 프로덕션 빌드용 모듈 번들러
- **ESLint** (v9.39.1) with typescript-eslint - 코드 린팅
- **Mocha** - 테스팅 프레임워크
- **pnpm** - 패키지 매니저

## 프로젝트 규칙

### 코드 스타일
- **Strict TypeScript**: 모든 엄격한 타입 체크 옵션 활성화
- **ES2022** 타겟 with Node16 모듈 해석
- **Import 네이밍**: ESLint로 camelCase 또는 PascalCase 강제
- **세미콜론**: 필수 (ESLint로 강제)
- **중괄호**: 제어문에 필수
- **동등 비교**: 엄격한 동등 비교(===) 필수
- **에러 던지기**: 반드시 Error 객체를 throw해야 함

### 아키텍처 패턴
- 표준 VS Code 확장 프로그램 구조 with activation/deactivation 라이프사이클
- 명령어는 `package.json`의 contributes 섹션을 통해 등록하고 extension.ts에서 구현
- 소스 코드는 `src/` 디렉터리에, 컴파일된 결과물은 `dist/`에 위치
- 프로덕션 배포를 위한 Webpack 번들링

### 테스팅 전략
- 테스트 파일은 `src/test/` 디렉터리에 위치
- VS Code API 테스팅을 위해 Mocha 테스트 프레임워크와 @vscode/test-electron 사용
- 테스트용 별도 watch 모드: `npm run watch-tests`
- 테스트는 실행 전 `out/` 디렉터리로 컴파일됨

### Git 워크플로우
- 변경 제안 관리를 위한 OpenSpec 워크플로우 통합
- 변경 제안은 `openspec/changes/` 디렉터리에서 추적
- 완료된 제안은 `openspec/changes/archive/`로 이동

## 도메인 컨텍스트
VS Code 확장 프로그램 개발의 표준 패턴과 모범 사례를 따르는 프로젝트입니다. 이 확장 프로그램은 VS Code Extension API를 사용하여 명령어, 설정 및 기타 기여 포인트를 통해 에디터에 기능을 추가합니다.

## 중요한 제약사항
- VS Code 엔진 ^1.107.0과의 호환성 유지 필수
- 확장 프로그램 활성화는 명령어 기반(activationEvents)
- 프로덕션 빌드는 Webpack을 통해 번들링되고 최적화되어야 함
- 보안을 위해 프로덕션에서는 소스맵 숨김

## 외부 종속성
- **VS Code Extension API**: 확장성 플랫폼을 제공하는 핵심 종속성
- **Webpack 툴체인**: 번들링 중 TypeScript 컴파일을 위한 ts-loader
- **VS Code Test Suite**: 확장 프로그램 테스팅을 위한 @vscode/test-cli와 @vscode/test-electron
