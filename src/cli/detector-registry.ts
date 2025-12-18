import { CLIDetector, CLIInfo } from '../types';

/**
 * CLI Detector 레지스트리
 * 모든 CLI Detector를 관리합니다
 */
export class DetectorRegistry {
    private detectors: Map<string, CLIDetector> = new Map();

    /**
     * Detector 등록
     * @param detector CLI Detector
     */
    register(detector: CLIDetector): void {
        this.detectors.set(detector.name, detector);
    }

    /**
     * 모든 CLI를 병렬로 감지
     * @returns 감지된 CLI 정보 맵
     */
    async detectAll(): Promise<Map<string, CLIInfo>> {
        const results = new Map<string, CLIInfo>();

        // 모든 detector를 병렬 실행
        const detectPromises = Array.from(this.detectors.values()).map(async (detector) => {
            try {
                const info = await detector.detect();
                return { detector, info };
            } catch (error) {
                return { detector, info: null };
            }
        });

        const detectorResults = await Promise.all(detectPromises);

        // 성공한 결과만 맵에 추가
        for (const { detector, info } of detectorResults) {
            if (info) {
                results.set(detector.name, info);
            }
        }

        return results;
    }

    /**
     * 필수 CLI가 모두 감지되었는지 확인
     * @param cliInfo 감지된 CLI 정보 맵
     * @returns 누락된 필수 CLI 이름 배열
     */
    getMissingRequiredCLIs(cliInfo: Map<string, CLIInfo>): string[] {
        const missing: string[] = [];

        for (const detector of this.detectors.values()) {
            if (detector.isRequired && !cliInfo.has(detector.name)) {
                missing.push(detector.name);
            }
        }

        return missing;
    }

    /**
     * 특정 CLI가 필수인지 확인
     * @param name CLI 이름
     * @returns 필수 여부
     */
    isRequired(name: string): boolean {
        const detector = this.detectors.get(name);
        return detector?.isRequired ?? false;
    }
}
