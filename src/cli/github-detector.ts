import { CLIDetector, CLIInfo } from '../types';
import { CLIExecutor } from './executor';

/**
 * GitHub CLI Detector
 */
export class GitHubDetector implements CLIDetector {
    readonly name = 'gh';
    readonly isRequired = false;

    constructor(private executor: CLIExecutor) { }

    async detect(): Promise<CLIInfo | null> {
        try {
            // gh --version 실행
            const versionResult = await this.executor.execute('gh', ['--version']);

            if (versionResult.exitCode !== 0 || !versionResult.stdout) {
                return null;
            }

            // 버전 파싱 (예: "gh version 2.40.1 (2023-12-13)")
            const versionMatch = versionResult.stdout.match(/gh version ([\d.]+)/);
            const version = versionMatch ? versionMatch[1] : 'unknown';

            // gh 경로 찾기
            const path = await this.executor.which('gh') ?? 'gh';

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
