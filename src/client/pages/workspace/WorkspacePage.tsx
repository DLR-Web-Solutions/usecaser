import { useState } from 'react';
import { FileText, FolderPlus, Shield, Sparkles, Users } from 'lucide-react';
import {
    Alert,
    Button,
    EmptyState,
    Sheet,
    Skeleton,
    Stat,
    Tabs,
} from '@/client/components/ui';
import { BuilderWorkspace } from './BuilderWorkspace';
import { MarkdownExportView } from './MarkdownExportView';
import { MatrixView } from './MatrixView';
import { ProjectBar } from './ProjectBar';
import { ProjectSheet, type ProjectSheetMode } from './ProjectSheet';
import { useWorkspaceState, type WorkspaceTab } from './useWorkspaceState';

export interface WorkspacePageProps {
    onNavigateKitchenSink: () => void;
}

export function WorkspacePage({ onNavigateKitchenSink }: WorkspacePageProps) {
    const state = useWorkspaceState();
    const [projectSheet, setProjectSheet] = useState<ProjectSheetMode>(null);
    const [markdownSheetOpen, setMarkdownSheetOpen] = useState(false);

    return (
        <div className="min-h-screen bg-canvas">
            <ProjectBar
                projects={state.projects}
                activeProjectId={state.activeProject?.id ?? ''}
                onSelectProject={state.selectProject}
                onOpenNewProject={() => setProjectSheet('create')}
                onOpenManageProject={() => setProjectSheet('manage')}
                onOpenMarkdownSheet={() => setMarkdownSheetOpen(true)}
                onNavigateKitchenSink={onNavigateKitchenSink}
            />

            <main className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8">
                {state.error ? (
                    <Alert
                        tone="danger"
                        title="Action error"
                        onDismiss={state.clearError}
                    >
                        {state.error}
                    </Alert>
                ) : null}

                {state.loading ? (
                    <div className="flex flex-col gap-4">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <Skeleton variant="card" />
                            <Skeleton variant="card" />
                            <Skeleton variant="card" />
                        </div>
                        <Skeleton variant="card" />
                    </div>
                ) : state.activeProject ? (
                    <>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <Stat
                                label="User Types"
                                value={state.activeProject.userTypes.length}
                                hint="Actors in this spec"
                                icon={<Users className="h-4 w-4" />}
                            />
                            <Stat
                                label="Capabilities"
                                value={state.activeProject.capabilities.length}
                                hint="What user types can do"
                                icon={<Shield className="h-4 w-4" />}
                            />
                            <Stat
                                label='Scenarios ("When...")'
                                value={state.activeProject.totalScenarios}
                                hint="Trigger → Expected outcome"
                                icon={<Sparkles className="h-4 w-4" />}
                            />
                        </div>

                        <Tabs<WorkspaceTab>
                            value={state.activeTab}
                            onChange={state.setActiveTab}
                            items={[
                                {
                                    id: 'builder',
                                    label: 'Builder',
                                    badge: state.activeProject.userTypes.length,
                                },
                                {
                                    id: 'matrix',
                                    label: 'Role × Capability Matrix',
                                    badge: state.activeProject.capabilities
                                        .length,
                                },
                                {
                                    id: 'markdown',
                                    label: 'Markdown Spec',
                                    icon: <FileText className="h-4 w-4" />,
                                },
                            ]}
                        />

                        {state.activeTab === 'builder' ? (
                            <BuilderWorkspace
                                project={state.activeProject}
                                activeRoleId={state.activeRoleId}
                                setActiveRoleId={state.setActiveRoleId}
                                busy={state.busy}
                                onToggleRole={state.toggleCapabilityRole}
                                onChangeStatus={state.updateCapabilityStatus}
                                onRunMutation={state.runMutation}
                            />
                        ) : null}

                        {state.activeTab === 'matrix' ? (
                            <MatrixView
                                project={state.activeProject}
                                busy={state.busy}
                                onToggleRole={state.toggleCapabilityRole}
                                onJumpToBuilder={() =>
                                    state.setActiveTab('builder')
                                }
                            />
                        ) : null}

                        {state.activeTab === 'markdown' ? (
                            <MarkdownExportView project={state.activeProject} />
                        ) : null}
                    </>
                ) : (
                    <EmptyState
                        icon={<FolderPlus className="h-7 w-7" />}
                        title="No use case projects yet"
                        description="Create a project to start adding User Types, Capabilities, and When scenarios."
                        action={
                            <Button onClick={() => setProjectSheet('create')}>
                                Create First Project
                            </Button>
                        }
                    />
                )}
            </main>

            <ProjectSheet
                mode={projectSheet}
                project={state.activeProject}
                busy={state.busy}
                onClose={() => setProjectSheet(null)}
                onRunMutation={state.runMutation}
            />

            <Sheet
                open={markdownSheetOpen && state.activeProject !== null}
                onClose={() => setMarkdownSheetOpen(false)}
                title="Live Markdown Spec"
                description="Updates automatically from your SQLite workspace."
            >
                {state.activeProject ? (
                    <MarkdownExportView project={state.activeProject} compact />
                ) : null}
            </Sheet>
        </div>
    );
}
