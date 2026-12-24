import { useState } from 'react';
import { Layers, PanelRight } from 'lucide-react';
import {
    Alert,
    Badge,
    Button,
    Card,
    Checkbox,
    EmptyState,
    SectionHeader,
    Sheet,
    Skeleton,
    Spinner,
    Stat,
    Table,
    TableCell,
    TableHead,
    TableHeaderCell,
    TableRow,
    Tabs,
} from '@/client/components/ui';

type DemoTab = 'builder' | 'matrix' | 'export';

function FeedbackAndDataSample() {
    const [tab, setTab] = useState<DemoTab>('builder');
    const [sheetOpen, setSheetOpen] = useState(false);

    return (
        <div className="flex flex-col gap-5">
            <Tabs
                variant="pill"
                value={tab}
                onChange={setTab}
                items={[
                    { id: 'builder', label: 'Builder', badge: 3 },
                    { id: 'matrix', label: 'Matrix' },
                    { id: 'export', label: 'Markdown' },
                ]}
            />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Stat label="User Types" value={4} hint="Guest → Admin" />
                <Stat label="Capabilities" value={12} hint="3 shared" />
                <Stat label="Scenarios" value={28} hint="When → Then" />
            </div>

            <div className="flex flex-col gap-2">
                <Alert tone="info" title="Info state">
                    Capabilities linked across roles appear in the matrix.
                </Alert>
                <Alert tone="danger" title="Error state">
                    At least one user type must remain assigned.
                </Alert>
            </div>

            <div className="flex items-center gap-4 border border-hairline bg-surface p-3">
                <Spinner />
                <div className="flex flex-1 flex-col gap-2">
                    <Skeleton variant="line" />
                    <Skeleton variant="pill" />
                </div>
            </div>

            <Table>
                <TableHead>
                    <tr>
                        <TableHeaderCell>Capability</TableHeaderCell>
                        <TableHeaderCell>Status</TableHeaderCell>
                        <TableHeaderCell>Member</TableHeaderCell>
                        <TableHeaderCell>Admin</TableHeaderCell>
                    </tr>
                </TableHead>
                <tbody>
                    <TableRow>
                        <TableCell>Submit support ticket</TableCell>
                        <TableCell>
                            <Badge tone="success">Ready</Badge>
                        </TableCell>
                        <TableCell>
                            <Checkbox defaultChecked aria-label="Member" />
                        </TableCell>
                        <TableCell>
                            <Checkbox defaultChecked aria-label="Admin" />
                        </TableCell>
                    </TableRow>
                </tbody>
            </Table>

            <EmptyState
                icon={<Layers className="h-6 w-6" />}
                title="No scenarios yet"
                description="Add a When trigger and expected result to document edge cases."
                action={<Button size="sm">Add Scenario</Button>}
            />

            <div>
                <Button
                    variant="secondary"
                    icon={<PanelRight className="h-4 w-4" />}
                    onClick={() => setSheetOpen(true)}
                >
                    Open Sheet Drawer
                </Button>
                <Sheet
                    open={sheetOpen}
                    onClose={() => setSheetOpen(false)}
                    title="Markdown Preview"
                    description="Slide-over panel primitive"
                >
                    <p className="text-sm text-ink">
                        Press Escape or click outside to close this drawer.
                    </p>
                </Sheet>
            </div>
        </div>
    );
}

export function DisplayAndFeedbackSection() {
    return (
        <Card>
            <div className="flex flex-col gap-4">
                <SectionHeader
                    microLabel="05 · Navigation, Feedback, Loading, Data & Overlay"
                    title="Tabs, Stats, Alerts, Loading, Table, EmptyState & Sheet"
                />
                <div className="grid gap-6 lg:grid-cols-[1fr_390px]">
                    <div className="border border-hairline bg-canvas p-4">
                        <FeedbackAndDataSample />
                    </div>
                    <div className="w-full max-w-[390px] border border-hairline-strong bg-canvas p-4">
                        <p className="mb-3 text-xs font-medium uppercase tracking-wider text-teal">
                            ~390px Mobile Preview
                        </p>
                        <FeedbackAndDataSample />
                    </div>
                </div>
            </div>
        </Card>
    );
}
