/**
 * CLI 실행 옵션
 */
export interface ExecuteOptions {
    /** 타임아웃 (밀리초, 기본: 5000) */
    timeout?: number;
    /** 작업 디렉터리 */
    cwd?: string;
}

/**
 * CLI 실행 결과
 */
export interface ExecuteResult {
    /** 표준 출력 */
    stdout: string;
    /** 표준 에러 */
    stderr: string;
    /** 종료 코드 */
    exitCode: number;
    /** 에러 (있는 경우) */
    error?: Error;
}

/**
 * CLI Detector 인터페이스
 */
export interface CLIDetector {
    /** CLI 이름 */
    readonly name: string;
    /** 필수 CLI 여부 */
    readonly isRequired: boolean;
    /** CLI 감지 */
    detect(): Promise<import('./check').CLIInfo | null>;
}