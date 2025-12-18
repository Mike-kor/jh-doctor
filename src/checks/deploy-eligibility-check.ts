import { BaseCheck } from './base-check';
import { CheckResult, CheckContext, CheckStatus } from '../types';

/**
 * Deploy Eligibility 체크
 * 모든 체크 결과를 종합하여 자동 배포 가능 여부를 판단합니다
 */
export class DeployEligibilityCheck extends BaseCheck {
    readonly id = 'Check-06';
    readonly name = 'Deploy Eligibility Check';
    readonly description = '자동 배포 가능 여부 종합 판정';

    private checkResults: CheckResult[] = [];

    /**
     * 이전 체크 결과 설정
     * @param results 체크 결과 배열
     */
    setCheckResults(results: CheckResult[]): void {
        this.checkResults = results;
    }

    async run(context: CheckContext): Promise<CheckResult> {
        // FAIL 개수
        const failures = this.checkResults.filter(r => r.status === CheckStatus.FAIL);
        const warnings = this.checkResults.filter(r => r.status === CheckStatus.WARN);
        const passes = this.checkResults.filter(r => r.status === CheckStatus.PASS);

        // FAIL이 하나라도 있으면 BLOCK
        if (failures.length > 0) {
            return {
                checkId: this.id,
                status: CheckStatus.BLOCK,
                title: this.name,
                message: '자동 배포가 차단되었습니다',
                details: {
                    failures: failures.length,
                    warnings: warnings.length,
                    passes: passes.length,
                    failedChecks: failures.map(f => f.title)
                }
            };
        }

        // WARN만 있으면 WARN
        if (warnings.length > 0) {
            return {
                checkId: this.id,
                status: CheckStatus.WARN,
                title: this.name,
                message: '주의가 필요합니다',
                details: {
                    warnings: warnings.length,
                    passes: passes.length,
                    warningChecks: warnings.map(w => w.title)
                }
            };
        }

        // 모두 PASS
        return {
            checkId: this.id,
            status: CheckStatus.PASS,
            title: this.name,
            message: '자동 배포가 가능합니다',
            details: {
                passes: passes.length
            }
        };
    }
}
