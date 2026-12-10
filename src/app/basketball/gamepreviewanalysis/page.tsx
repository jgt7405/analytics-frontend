import { sportPageMetadata } from "@/app/metadata";
import GamePreviewAnalysisDashboard from "@/components/features/basketball/GamePreviewAnalysisDashboard";

export const metadata = sportPageMetadata("basketball", "gamepreviewanalysis");

export default function BasketballGamePreviewAnalysisPage() {
  return <GamePreviewAnalysisDashboard />;
}
