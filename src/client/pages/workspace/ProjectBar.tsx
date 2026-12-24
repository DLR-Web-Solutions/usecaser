import { FileCode2, FolderPlus, LayoutGrid, Settings2 } from 'lucide-react';
import type { ProjectSummaryModel } from '@/client/adapters/project.adapter';
import { Button, Select } from '@/client/components/ui';

export interface ProjectBarProps {
    projects: ProjectSummaryModel[];
    activeProjectId: string;
    onSelectProject: (projectId: string) => void;
    onOpenNewProject: () => void;
    onOpenManageProject: () => void;
    onOpenMarkdownSheet: () => void;
    onNavigateKitchenSink: () => void;
}

export function ProjectBar({
    projects,
    activeProjectId,
    onSelectProject,
    onOpenNewProject,
    onOpenManageProject,
    onOpenMarkdownSheet,
    onNavigateKitchenSink,
}: ProjectBarProps) {
    const projectOptions = projects.map((p) => ({
        value: p.id,
        label: `${p.name} (${p.userTypeCount} roles · ${p.capabilityCount} caps)`,
    }));

    return (
        <header className="border-b border-hairline-dark bg-navy text-on-dark">
            <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:px-8">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <span className="border border-teal bg-navy-raised px-2.5 py-1 font-display text-xs font-extrabold uppercase tracking-widest text-mint">
                            DLR
                        </span>
                        <div>
                            <h1 className="font-display text-xl font-extrabold uppercase tracking-tight">
                                Usecaser
                            </h1>
                            <p className="text-xs text-on-dark-muted">
                                User Type → Capabilities → When scenarios →
                                Markdown
                            </p>
                        </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <Button
                            variant="dark-ghost"
                            size="sm"
                            icon={<LayoutGrid className="h-4 w-4" />}
                            onClick={onNavigateKitchenSink}
                        >
                            Kitchen Sink
                        </Button>
                        <Button
                            variant="secondary"
                            size="sm"
                            icon={<FileCode2 className="h-4 w-4" />}
                            onClick={onOpenMarkdownSheet}
                            disabled={!activeProjectId}
                        >
                            Live Markdown
                        </Button>
                        <Button
                            variant="primary"
                            size="sm"
                            icon={<FolderPlus className="h-4 w-4" />}
                            onClick={onOpenNewProject}
                        >
                            New Project
                        </Button>
                    </div>
                </div>

                {projects.length > 0 ? (
                    <div className="flex flex-col gap-2 border-t border-hairline-dark pt-3 sm:flex-row sm:items-end">
                        <div className="flex-1 sm:max-w-md">
                            <Select
                                aria-label="Active project"
                                value={activeProjectId}
                                options={projectOptions}
                                onChange={(event) =>
                                    onSelectProject(event.target.value)
                                }
                            />
                        </div>
                        <Button
                            variant="dark-ghost"
                            size="sm"
                            icon={<Settings2 className="h-4 w-4" />}
                            onClick={onOpenManageProject}
                            disabled={!activeProjectId}
                        >
                            Project Settings / Import
                        </Button>
                    </div>
                ) : null}
            </div>
        </header>
    );
}
