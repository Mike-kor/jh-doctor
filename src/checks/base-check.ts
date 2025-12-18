import { CheckResult, CheckContext, CheckStatus } from '../types';
import { CLIExecutor } from '../cli';

/**
 * 기본 체크 추상 클래스
 */
export abstract class BaseCheck {
    abstract readonly id: string;
    abstract readonly name: string;
    abstract readonly description: string;

    constructor(protected executor: CLIExecutor) { }

    /**
     * 체크 실행
     * @param context 체크 컨텍스트
     * @returns 체크 결과
     */
    abstract run(context: CheckContext): Promise<CheckResult>;

    /**
     * 의존하는 CLI 목록
     * @returns CLI 이름 배열
     */
    protected getDependencies(): string[] {
        return [];
    }

    /**
     * 필요한 CLI가 모두 설치되어 있는지 확인
     * @param context 체크 컨텍스트
     * @returns 모두 설치되어 있으면 true
     */
    protected hasRequiredCLIs(context: CheckContext): boolean {
        const dependencies = this.getDependencies();
        return dependencies.every(dep => context.cliInfo.has(dep));
    }

    /**
     * SKIP 결과 생성
     * @param reason 스킵 이유
     * @returns 체크 결과
     */
    protected createSkipResult(reason: string): CheckResult {
        return {
            checkId: this.id,
            status: CheckStatus.SKIP,
            title: this.name,
            message: reason
        };
    }
}
