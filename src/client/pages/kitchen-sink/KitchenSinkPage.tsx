import { ArrowLeft } from 'lucide-react';
import { Button, Card, PageHeader } from '@/client/components/ui';
import { ActionsAndBadgesSection } from './ActionsAndBadgesSection';
import { DisplayAndFeedbackSection } from './DisplayAndFeedbackSection';
import { FormsSection } from './FormsSection';
import { TokensAndTypeSection } from './TokensAndTypeSection';

export interface KitchenSinkPageProps {
    onNavigateHome: () => void;
}

export function KitchenSinkPage({ onNavigateHome }: KitchenSinkPageProps) {
    return (
        <main className="min-h-screen bg-canvas">
            <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
                <PageHeader
                    eyebrow="DLR Design System · Visual SSOT"
                    title="Usecaser Kitchen Sink"
                    description="Renders live primitives from src/client/components/ui/ and tokens from src/client/styles/theme.css."
                    actions={
                        <Button
                            variant="secondary"
                            icon={<ArrowLeft className="h-4 w-4" />}
                            onClick={onNavigateHome}
                        >
                            Back to Workspace
                        </Button>
                    }
                />

                <Card tone="dark">
                    <p className="font-display text-sm font-bold uppercase tracking-wider text-mint">
                        Dark Surface Contract
                    </p>
                    <p className="mt-1 text-sm text-on-dark-muted">
                        Alternating navy sections and sharp 0px borders paired
                        with pill status indicators.
                    </p>
                </Card>

                <TokensAndTypeSection />
                <ActionsAndBadgesSection />
                <FormsSection />
                <DisplayAndFeedbackSection />
            </div>
        </main>
    );
}
