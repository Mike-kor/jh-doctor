import { CheckResult, CheckStatus } from '../types';

/**
 * 결과 Presenter
 * 진단 결과를 사용자에게 표시합니다
 */
export class ResultPresenter {
    private static readonly STATUS_ICONS = {
        [CheckStatus.PASS]: '✔',
        [CheckStatus.FAIL]: '❌',
        [CheckStatus.WARN]: '⚠',
        [CheckStatus.INFO]: 'ℹ',
        [CheckStatus.SKIP]: '⊝',
        [CheckStatus.BLOCK]: '🚫'
    };

    /**
     * 요약 메시지 생성
     * @param results 체크 결과 배열
     * @returns 요약 메시지
     */
    getSummaryMessage(results: CheckResult[]): string {
        const passed = results.filter(r => r.status === CheckStatus.PASS).length;
        const failed = results.filter(r => r.status === CheckStatus.FAIL).length;
        const warned = results.filter(r => r.status === CheckStatus.WARN).length;
        const blocked = results.filter(r => r.status === CheckStatus.BLOCK).length;

        if (blocked > 0 || failed > 0) {
            return `❌ Identity Doctor: ${failed} failed, ${warned} warning${warned !== 1 ? 's' : ''}`;
        }

        if (warned > 0) {
            return `⚠ Identity Doctor: ${passed} passed, ${warned} warning${warned !== 1 ? 's' : ''}`;
        }

        return `✔ Identity Doctor: ${passed} passed`;
    }

    /**
     * 상세 리포트 생성
     * @param results 체크 결과 배열
     * @param cliInfo CLI 정보 맵
     * @returns 상세 리포트 텍스트
     */
    getDetailedReport(results: CheckResult[], cliInfo: Map<string, any>): string {
        const lines: string[] = [];
        const timestamp = new Date().toLocaleString('ko-KR');

        lines.push('=== Identity Doctor Diagnosis Report ===');
        lines.push(`Timestamp: ${timestamp}`);
        lines.push('');

        // CLI 감지 결과
        lines.push('[CLI Detection]');
        if (cliInfo.size === 0) {
            lines.push('No CLIs detected');
        } else {
            for (const [name, info] of cliInfo) {
                lines.push(`${ResultPresenter.STATUS_ICONS[CheckStatus.PASS]} ${name.charAt(0).toUpperCase() + name.slice(1)} CLI (v${info.version})`);
            }
        }
        lines.push('');

        // 체크 결과
        lines.push('[Checks]');
        for (const result of results) {
            const icon = ResultPresenter.STATUS_ICONS[result.status];
            lines.push(`${icon} ${result.status} | ${result.title}`);
            lines.push(`  └─ ${result.message}`);

            if (result.details) {
                for (const [key, value] of Object.entries(result.details)) {
                    if (typeof value === 'object') {
                        lines.push(`  ├─ ${key}: ${JSON.stringify(value)}`);
                    } else {
                        lines.push(`  ├─ ${key}: ${value}`);
                    }
                }
            }

            lines.push('');
        }

        // 권장 조치
        const actionsResults = results.filter(r => r.suggestedActions && r.suggestedActions.length > 0);
        if (actionsResults.length > 0) {
            lines.push('[Suggested Actions]');
            let actionIndex = 1;
            for (const result of actionsResults) {
                if (result.suggestedActions) {
                    for (const action of result.suggestedActions) {
                        lines.push(`${actionIndex}. ${action.label}`);
                        lines.push(`   Command: ${action.command} ${action.args.join(' ')}`);
                        lines.push(`   ${action.description}`);
                        lines.push('');
                        actionIndex++;
                    }
                }
            }
        }

        lines.push('=== End of Report ===');

        return lines.join('\n');
    }
}
