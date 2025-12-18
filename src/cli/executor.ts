import { spawn } from 'child_process';
import { ExecuteOptions, ExecuteResult } from '../types';

/**
 * CLI 실행기
 * 외부 CLI 명령어를 안전하게 실행합니다.
 */
export class CLIExecutor {
    private readonly defaultTimeout: number = 5000;

    /**
     * CLI 명령어를 실행합니다
     * @param command 실행할 명령어
     * @param args 명령어 인자
     * @param options 실행 옵션
     * @returns 실행 결과
     */
    async execute(
        command: string,
        args: string[] = [],
        options?: ExecuteOptions
    ): Promise<ExecuteResult> {
        const timeout = options?.timeout ?? this.defaultTimeout;
        const cwd = options?.cwd ?? process.cwd();

        return new Promise<ExecuteResult>((resolve) => {
            let stdout = '';
            let stderr = '';
            let timedOut = false;

            const child = spawn(command, args, {
                cwd,
                shell: process.platform === 'win32'
            });

            // 타임아웃 설정
            const timer = setTimeout(() => {
                timedOut = true;
                child.kill();
                resolve({
                    stdout,
                    stderr,
                    exitCode: -1,
                    error: new Error(`Command timed out after ${timeout}ms`)
                });
            }, timeout);

            child.stdout?.on('data', (data) => {
                stdout += data.toString();
            });

            child.stderr?.on('data', (data) => {
                stderr += data.toString();
            });

            child.on('error', (error) => {
                clearTimeout(timer);
                if (!timedOut) {
                    resolve({
                        stdout,
                        stderr,
                        exitCode: -1,
                        error
                    });
                }
            });

            child.on('close', (code) => {
                clearTimeout(timer);
                if (!timedOut) {
                    resolve({
                        stdout: stdout.trim(),
                        stderr: stderr.trim(),
                        exitCode: code ?? -1,
                        error: code !== 0 ? new Error(`Command exited with code ${code}`) : undefined
                    });
                }
            });
        });
    }

    /**
     * which 명령어로 CLI 경로를 찾습니다
     * @param command CLI 이름
     * @returns CLI 경로 또는 null
     */
    async which(command: string): Promise<string | null> {
        const whichCommand = process.platform === 'win32' ? 'where' : 'which';
        const result = await this.execute(whichCommand, [command]);

        if (result.exitCode === 0 && result.stdout) {
            // 첫 번째 줄만 반환 (여러 경로가 있을 수 있음)
            return result.stdout.split('\n')[0].trim();
        }

        return null;
    }
}
