import { BaseCheck } from './base-check';
import { CheckResult, CheckContext, CheckStatus } from '../types';

/**
 * Git Remote 체크
 * Git remote 설정을 확인합니다
 */
export class GitRemoteCheck extends BaseCheck {
    readonly id = 'Check-02';
    readonly name = 'Git Remote Check';
    readonly description = 'Git remote 설정 및 인증 확인';

    protected getDependencies(): string[] {
        return ['git'];
    }

    async run(context: CheckContext): Promise<CheckResult> {
        if (!this.hasRequiredCLIs(context)) {
            return this.createSkipResult('Git CLI가 설치되지 않았습니다');
        }

        try {
            // git remote -v 실행
            const remoteResult = await this.executor.execute('git', ['remote', '-v'], {
                cwd: context.workspaceRoot
            });

            if (remoteResult.exitCode !== 0 || !remoteResult.stdout) {
                return {
                    checkId: this.id,
                    status: CheckStatus.FAIL,
                    title: this.name,
                    message: 'Git remote가 설정되지 않았습니다',
                    details: {
                        stdout: remoteResult.stdout,
                        stderr: remoteResult.stderr
                    },
                    suggestedActions: [
                        {
                            label: 'Git remote 추가',
                            command: 'git',
                            args: ['remote', 'add', 'origin', '<repository-url>'],
                            description: 'Git remote를 추가합니다'
                        }
                    ]
                };
            }

            // origin remote 찾기
            const lines = remoteResult.stdout.split('\n');
            const originLine = lines.find(line => line.startsWith('origin'));

            if (!originLine) {
                return {
                    checkId: this.id,
                    status: CheckStatus.WARN,
                    title: this.name,
                    message: 'origin remote가 설정되지 않았습니다',
                    details: {
                        remotes: remoteResult.stdout
                    }
                };
            }

            // Remote URL 파싱
            const urlMatch = originLine.match(/origin\s+(\S+)/);
            const url = urlMatch ? urlMatch[1] : '';

            // SSH vs HTTPS 감지
            let authType: 'SSH' | 'HTTPS' | 'Unknown' = 'Unknown';
            let repository = '';

            if (url.startsWith('git@')) {
                authType = 'SSH';
                // git@github.com:user/repo.git -> user/repo
                const match = url.match(/git@[^:]+:(.+?)(?:\.git)?$/);
                repository = match ? match[1] : url;
            } else if (url.startsWith('https://')) {
                authType = 'HTTPS';
                // https://github.com/user/repo.git -> user/repo
                const match = url.match(/https:\/\/[^/]+\/(.+?)(?:\.git)?$/);
                repository = match ? match[1] : url;
            }

            return {
                checkId: this.id,
                status: CheckStatus.PASS,
                title: this.name,
                message: `Git remote가 올바르게 설정되어 있습니다 (${authType})`,
                details: {
                    url,
                    authType,
                    repository
                }
            };
        } catch (error) {
            return {
                checkId: this.id,
                status: CheckStatus.FAIL,
                title: this.name,
                message: `체크 실행 중 오류 발생: ${error instanceof Error ? error.message : String(error)}`,
                details: {
                    error: error instanceof Error ? error.message : String(error)
                }
            };
        }
    }
}
