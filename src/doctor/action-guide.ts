import * as vscode from 'vscode';
import { CheckResult, Action } from '../types';
import { CLIExecutor } from '../cli';

/**
 * Action Guide
 * 문제 해결을 위한 인터랙티브 가이드를 제공합니다
 */
export class ActionGuide {
    constructor(private executor: CLIExecutor) { }

    /**
     * 사용자에게 액션을 제안하고 실행합니다
     * @param results 체크 결과 배열
     */
    async suggestActions(results: CheckResult[]): Promise<void> {
        // suggestedActions가 있는 결과만 필터링
        const actionsResults = results.filter(
            r => r.suggestedActions && r.suggestedActions.length > 0
        );

        if (actionsResults.length === 0) {
            return;
        }

        // 모든 액션 수집
        const actions: Array<{ action: Action; checkTitle: string }> = [];
        for (const result of actionsResults) {
            if (result.suggestedActions) {
                for (const action of result.suggestedActions) {
                    actions.push({ action, checkTitle: result.title });
                }
            }
        }

        // Quick Pick으로 액션 선택
        const items: vscode.QuickPickItem[] = actions.map((item, index) => ({
            label: item.action.label,
            description: `${item.checkTitle}`,
            detail: item.action.description,
            index
        } as any));

        const selected = await vscode.window.showQuickPick(items, {
            placeHolder: '실행할 액션을 선택하세요',
            ignoreFocusOut: true
        });

        if (!selected) {
            return;
        }

        const selectedAction = actions[(selected as any).index].action;

        // 명령어 실행 확인
        const commandText = `${selectedAction.command} ${selectedAction.args.join(' ')}`;
        const confirm = await vscode.window.showInformationMessage(
            `다음 명령어를 실행하시겠습니까?\n\n${commandText}`,
            { modal: true },
            '실행',
            '취소'
        );

        if (confirm !== '실행') {
            vscode.window.showInformationMessage(
                '명령어를 실행하지 않았습니다. 나중에 터미널에서 수동으로 실행할 수 있습니다.'
            );
            return;
        }

        // 터미널에서 실행
        await this.executeInTerminal(selectedAction);

        // 재진단 제안
        const rediagnose = await vscode.window.showInformationMessage(
            '명령어가 실행되었습니다. 다시 진단하시겠습니까?',
            '재진단',
            '나중에'
        );

        if (rediagnose === '재진단') {
            vscode.commands.executeCommand('jh-doctor.diagnose');
        }
    }

    /**
     * 터미널에서 명령어 실행
     * @param action 실행할 액션
     */
    private async executeInTerminal(action: Action): Promise<void> {
        const terminal = vscode.window.createTerminal('Identity Doctor');
        terminal.show();

        const command = `${action.command} ${action.args.join(' ')}`;
        terminal.sendText(command);
    }
}
