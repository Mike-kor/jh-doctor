import { BaseCheck } from './base-check';
import { CheckResult, CheckContext, CheckStatus } from '../types';

/**
 * Git Identity 체크
 * Git config의 user.name과 user.email을 확인합니다
 */
export class GitIdentityCheck extends BaseCheck {
    readonly id = 'Check-01';
    readonly name = 'Git Identity Check';
    readonly description = 'Git 커밋 Identity 확인';

    protected getDependencies(): string[] {
        return ['git'];
    }

    async run(context: CheckContext): Promise<CheckResult> {
        if (!this.hasRequiredCLIs(context)) {
            return this.createSkipResult('Git CLI가 설치되지 않았습니다');
        }

        try {
            // git config user.name 확인
            const nameResult = await this.executor.execute('git', ['config', 'user.name'], {
                cwd: context.workspaceRoot
            });

            // git config user.email 확인
            const emailResult = await this.executor.execute('git', ['config', 'user.email'], {
                cwd: context.workspaceRoot
            });

            const userName = nameResult.stdout || '';
            const userEmail = emailResult.stdout || '';

            // 둘 다 설정되지 않은 경우
            if (!userName && !userEmail) {
                return {
                    checkId: this.id,
                    status: CheckStatus.FAIL,
                    title: this.name,
                    message: 'Git user.name과 user.email이 설정되지 않았습니다',
                    details: {
                        userName: '(미설정)',
                        userEmail: '(미설정)'
                    },
                    suggestedActions: [
                        {
                            label: 'Git 이름 설정',
                            command: 'git',
                            args: ['config', 'user.name', '"Your Name"'],
                            description: 'Git 커밋에 사용할 이름을 설정합니다'
                        },
                        {
                            label: 'Git 이메일 설정',
                            command: 'git',
                            args: ['config', 'user.email', '"your.email@example.com"'],
                            description: 'Git 커밋에 사용할 이메일을 설정합니다'
                        }
                    ]
                };
            }

            // 하나만 설정된 경우
            if (!userName || !userEmail) {
                return {
                    checkId: this.id,
                    status: CheckStatus.WARN,
                    title: this.name,
                    message: `Git ${!userName ? 'user.name' : 'user.email'}이 설정되지 않았습니다`,
                    details: {
                        userName: userName || '(미설정)',
                        userEmail: userEmail || '(미설정)'
                    },
                    suggestedActions: !userName ? [
                        {
                            label: 'Git 이름 설정',
                            command: 'git',
                            args: ['config', 'user.name', '"Your Name"'],
                            description: 'Git 커밋에 사용할 이름을 설정합니다'
                        }
                    ] : [
                        {
                            label: 'Git 이메일 설정',
                            command: 'git',
                            args: ['config', 'user.email', '"your.email@example.com"'],
                            description: 'Git 커밋에 사용할 이메일을 설정합니다'
                        }
                    ]
                };
            }

            // GitHub CLI로 계정 확인 (선택적)
            let githubEmail: string | undefined;
            if (context.cliInfo.has('gh')) {
                try {
                    const ghResult = await this.executor.execute('gh', ['auth', 'status']);
                    // gh auth status 출력에서 이메일 추출 시도
                    const emailMatch = ghResult.stdout.match(/Logged in to github\.com as (\S+)/);
                    if (emailMatch) {
                        githubEmail = emailMatch[1];
                    }
                } catch {
                    // GitHub CLI 실행 실패는 무시
                }
            }

            // 모두 설정된 경우
            const result: CheckResult = {
                checkId: this.id,
                status: CheckStatus.PASS,
                title: this.name,
                message: 'Git Identity가 올바르게 설정되어 있습니다',
                details: {
                    userName,
                    userEmail,
                    ...(githubEmail && { githubAccount: githubEmail })
                }
            };

            // GitHub 계정과 비교 (있는 경우)
            if (githubEmail && !userEmail.includes(githubEmail)) {
                result.status = CheckStatus.WARN;
                result.message = 'Git 이메일과 GitHub 계정이 일치하지 않습니다';
                result.suggestedActions = [
                    {
                        label: 'Git 이메일을 GitHub 계정과 일치시키기',
                        command: 'git',
                        args: ['config', 'user.email', `"${githubEmail}"`],
                        description: 'Git 이메일을 GitHub 계정과 동일하게 설정합니다'
                    }
                ];
            }

            return result;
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
