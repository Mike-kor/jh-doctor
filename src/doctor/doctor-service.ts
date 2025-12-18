import * as vscode from 'vscode';
import { CheckResult, CheckContext } from '../types';
import {
    CLIExecutor,
    DetectorRegistry,
    GitDetector,
    VercelDetector,
    GitHubDetector
} from '../cli';
import {
    GitIdentityCheck,
    GitRemoteCheck,
    VercelAuthCheck,
    DeployEligibilityCheck
} from '../checks';
import { ResultPresenter } from './result-presenter';
import { ActionGuide } from './action-guide';

/**
 * Doctor Service
 * 전체 진단 프로세스를 오케스트레이션합니다
 */
export class DoctorService {
    private executor: CLIExecutor;
    private registry: DetectorRegistry;
    private presenter: ResultPresenter;
    private actionGuide: ActionGuide;

    constructor(private outputChannel: vscode.OutputChannel) {
        this.executor = new CLIExecutor();
        this.registry = new DetectorRegistry();
        this.presenter = new ResultPresenter();
        this.actionGuide = new ActionGuide(this.executor);

        // Detector 등록
        this.registry.register(new GitDetector(this.executor));
        this.registry.register(new VercelDetector(this.executor));
        this.registry.register(new GitHubDetector(this.executor));
    }

    /**
     * 진단 실행
     * @param workspaceRoot 워크스페이스 루트 경로
     */
    async diagnose(workspaceRoot: string): Promise<void> {
        try {
            this.outputChannel.clear();
            this.outputChannel.show(true);

            // 1. CLI 감지
            this.outputChannel.appendLine('CLI 감지 중...');
            const cliInfo = await this.registry.detectAll();

            // 필수 CLI 확인
            const missingRequired = this.registry.getMissingRequiredCLIs(cliInfo);
            if (missingRequired.length > 0) {
                const message = `필수 CLI가 설치되지 않았습니다: ${missingRequired.join(', ')}`;
                vscode.window.showErrorMessage(message);
                this.outputChannel.appendLine(`❌ ${message}`);
                return;
            }

            // 2. 체크 실행
            this.outputChannel.appendLine('Identity 체크 실행 중...\n');

            const context: CheckContext = {
                workspaceRoot,
                cliInfo
            };

            const checks = [
                new GitIdentityCheck(this.executor),
                new GitRemoteCheck(this.executor),
                new VercelAuthCheck(this.executor)
            ];

            const results: CheckResult[] = [];
            for (const check of checks) {
                const result = await check.run(context);
                results.push(result);
            }

            // 3. Deploy Eligibility 체크
            const deployCheck = new DeployEligibilityCheck(this.executor);
            deployCheck.setCheckResults(results);
            const deployResult = await deployCheck.run(context);
            results.push(deployResult);

            // 4. 결과 표시
            const summary = this.presenter.getSummaryMessage(results);
            const detailed = this.presenter.getDetailedReport(results, cliInfo);

            this.outputChannel.appendLine(detailed);
            vscode.window.showInformationMessage(summary);

            // 5. 액션 가이드
            await this.actionGuide.suggestActions(results);
        } catch (error) {
            const message = `진단 중 오류 발생: ${error instanceof Error ? error.message : String(error)}`;
            vscode.window.showErrorMessage(message);
            this.outputChannel.appendLine(`❌ ${message}`);
        }
    }
}
