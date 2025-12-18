import { CLIDetector, CLIInfo } from '../types';
import { CLIExecutor } from './executor';

/**
 * Git CLI Detector
 */
export class GitDetector implements CLIDetector {
    readonly name = 'git';
    readonly isRequired = true;

    constructor(private executor: CLIExecutor) { }

    async detect(): Promise<CLIInfo | null> {
        try {
            // git --version 실행
            const versionResult = await this.executor.execute('git', ['--version']);

            if (versionResult.exitCode !== 0 || !versionResult.stdout) {
                return null;
            }

            // 버전 파싱 (예: "git version 2.42.0")
            const versionMatch = versionResult.stdout.match(/git version ([\d.]+)/);
            const version = versionMatch ? versionMatch[1] : 'unknown';

            // git 경로 찾기
            const path = await this.executor.which('git') ?? 'git';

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
