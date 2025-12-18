/**
 * 체크 결과 상태
 */
export enum CheckStatus {
    PASS = 'PASS',
    FAIL = 'FAIL',
    WARN = 'WARN',
    INFO = 'INFO',
    SKIP = 'SKIP',
    BLOCK = 'BLOCK'
}

/**
 * 권장 조치 액션
 */
export interface Action {
    /** 액션 레이블 (사용자에게 표시) */
    label: string;
    /** 실행할 명령어 */
    command: string;
    /** 명령어 인자 */
    args: string[];
    /** 액션 설명 */
    description: string;
}

/**
 * 체크 결과
 */
export interface CheckResult {
    /** 체크 ID (예: "Check-01") */
    checkId: string;
    /** 체크 상태 */
    status: CheckStatus;
    /** 체크 제목 */
    title: string;
    /** 메시지 */
    message: string;
    /** 상세 정보 (키-값 쌍) */
    details?: Record<string, any>;
    /** 권장 조치 목록 */
    suggestedActions?: Action[];
}

/**
 * CLI 정보
 */
export interface CLIInfo {
    /** CLI 이름 */
    name: string;
    /** 버전 */
    version: string;
    /** 실행 경로 */
    path: string;
    /** 설치 여부 */
    isInstalled: boolean;
}

/**
 */
export interface CheckContext {
    /** 워크스페이스 루트 경로 */
    workspaceRoot: string;
    /** 감지된 CLI 정보 맵 */
    cliInfo: Map<string, CLIInfo>;
}


