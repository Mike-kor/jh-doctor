import { CLIDetector, CLIInfo } from '../types';
import { CLIExecutor } from './executor';

/**
 * Vercel CLI Detector
 */
export class VercelDetector implements CLIDetector {
    readonly name = 'vercel';
    readonly isRequired = false;

    constructor(private executor: CLIExecutor) { }

    async detect(): Promise<CLIInfo | null> {
        try {
            // vercel --version 실행
            const versionResult = await this.executor.execute('vercel', ['--version']);

            if (versionResult.exitCode !== 0 || !versionResult.stdout) {
                return null;
            }

            // 버전 파싱 (예: "Vercel CLI 33.0.1" 또는 "33.0.1")
            const version = versionResult.stdout.replace(/Vercel CLI\s*/i, '').trim();

            // vercel 경로 찾기
            const path = await this.executor.which('vercel') ?? 'vercel';

            return {
                name: this.name,
                version,
                path,
                isInstalled: true
            };
        } catch (error) {
            return null;
        }
    }
}
