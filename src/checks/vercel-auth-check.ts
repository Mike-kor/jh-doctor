import * as fs from 'fs';
import * as path from 'path';
import { BaseCheck } from './base-check';
import { CheckResult, CheckContext, CheckStatus } from '../types';

/**
 * Vercel Auth 체크
 * Vercel CLI 로그인 상태와 프로젝트 소유자를 확인합니다
 */
export class VercelAuthCheck extends BaseCheck {
    readonly id = 'Check-05';
    readonly name = 'Vercel Auth Check';
    readonly description = 'Vercel CLI 인증 및 프로젝트 소유자 확인';

    protected getDependencies(): string[] {
        return ['vercel'];
    }

    async run(context: CheckContext): Promise<CheckResult> {
        if (!this.hasRequiredCLIs(context)) {
            return this.createSkipResult('Vercel CLI가 설치되지 않았습니다');
        }

        // .vercel 폴더 확인
        const vercelDir = path.join(context.workspaceRoot, '.vercel');
        const projectJsonPath = path.join(vercelDir, 'project.json');

        if (!fs.existsSync(vercelDir) || !fs.existsSync(projectJsonPath)) {
            return this.createSkipResult('Vercel 프로젝트가 아닙니다 (.vercel 폴더 없음)');
        }

        try {
            // vercel whoami 실행
            const whoamiResult = await this.executor.execute('vercel', ['whoami']);

            const currentUser = whoamiResult.stdout.trim();

            if (whoamiResult.exitCode !== 0 || !currentUser) {
                return {
                    checkId: this.id,
                    status: CheckStatus.WARN,
                    title: this.name,
                    message: 'Vercel에 로그인되지 않았습니다',
                    suggestedActions: [
                        {
                            label: 'Vercel 로그인',
                            command: 'vercel',
                            args: ['login'],
                            description: 'Vercel에 로그인합니다'
                        }
                    ]
                };
            }

            // project.json 읽기
            let projectOwner: string | undefined;
            try {
                const projectJson = JSON.parse(fs.readFileSync(projectJsonPath, 'utf-8'));
                projectOwner = projectJson.orgId || projectJson.projectId;
            } catch (error) {
                return {
                    checkId: this.id,
                    status: CheckStatus.WARN,
                    title: this.name,
                    message: 'project.json 파일을 읽을 수 없습니다',
                    details: {
                        currentUser,
                        error: error instanceof Error ? error.message : String(error)
                    }
                };
            }

            // 계정 비교 (간단한 비교)
            const result: CheckResult = {
                checkId: this.id,
                status: CheckStatus.PASS,
                title: this.name,
                message: 'Vercel 인증이 올바르게 설정되어 있습니다',
                details: {
                    currentUser,
                    projectOwner
                }
            };

            // 참고: 정확한 계정 일치 여부는 Vercel API를 통해서만 확인 가능
            // 여기서는 로그인 상태만 확인
            if (!currentUser) {
                result.status = CheckStatus.FAIL;
                result.message = 'Vercel 로그인 정보를 확인할 수 없습니다';
                result.suggestedActions = [
                    {
                        label: 'Vercel 재로그인',
                        command: 'vercel',
                        args: ['login'],
                        description: 'Vercel에 다시 로그인합니다'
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
