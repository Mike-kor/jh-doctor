import * as vscode from 'vscode';
import { DoctorService } from './doctor';

let statusBarItem: vscode.StatusBarItem;
let outputChannel: vscode.OutputChannel;
let doctorService: DoctorService;

export function activate(context: vscode.ExtensionContext) {
	console.log('Identity Doctor extension is now active');

	// Output Channel 생성
	outputChannel = vscode.window.createOutputChannel('Identity Doctor');
	context.subscriptions.push(outputChannel);

	// Doctor Service 초기화
	doctorService = new DoctorService(outputChannel);

	// Status Bar Item 생성
	statusBarItem = vscode.window.createStatusBarItem(
		vscode.StatusBarAlignment.Left,
		100
	);
	statusBarItem.text = '$(pulse) Identity Doctor';
	statusBarItem.tooltip = 'Identity 진단 실행';
	statusBarItem.command = 'jh-doctor.diagnose';
	statusBarItem.show();
	context.subscriptions.push(statusBarItem);

	// 진단 명령어 등록
	const diagnoseCommand = vscode.commands.registerCommand('jh-doctor.diagnose', async () => {
		const workspaceFolders = vscode.workspace.workspaceFolders;

		if (!workspaceFolders || workspaceFolders.length === 0) {
			vscode.window.showErrorMessage('워크스페이스 폴더를 열어주세요');
			return;
		}

		const workspaceRoot = workspaceFolders[0].uri.fsPath;

		// 상태 바 업데이트
		statusBarItem.text = '$(sync~spin) Diagnosing...';

		try {
			await doctorService.diagnose(workspaceRoot);
		} finally {
			// 상태 바 복원
			statusBarItem.text = '$(pulse) Identity Doctor';
		}
	});

	context.subscriptions.push(diagnoseCommand);
}

export function deactivate() {
	if (statusBarItem) {
		statusBarItem.dispose();
	}
	if (outputChannel) {
		outputChannel.dispose();
	}
}
