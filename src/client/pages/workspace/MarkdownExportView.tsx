import { useMemo, useState } from 'react';
import { Check, Copy, Download, FileJson } from 'lucide-react';
import type { ProjectModel } from '@/client/adapters/project.adapter';
import { Button, Card, SectionHeader, Tabs } from '@/client/components/ui';
import { usecaserApi } from '@/client/services/usecaser.api';
import { renderProjectMarkdown } from '@/shared/markdown';

export interface MarkdownExportViewProps {
    project: ProjectModel;
    compact?: boolean;
}

function triggerDownload(filename: string, content: string, mime: string) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
}

function slugify(value: string): string {
    return (
        value
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '') || 'usecaser-spec'
    );
}

export function MarkdownExportView({
    project,
    compact = false,
}: MarkdownExportViewProps) {
    const [groupBy, setGroupBy] = useState<'role' | 'capability'>('role');
    const [copied, setCopied] = useState(false);

    const markdown = useMemo(
        () => renderProjectMarkdown(project, { groupBy }),
        [project, groupBy],
    );

    const handleCopy = async () => {
        await navigator.clipboard.writeText(markdown);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
    };

    const handleDownloadMd = () => {
        triggerDownload(
            `${slugify(project.name)}-use-cases.md`,
            markdown,
            'text/markdown;charset=utf-8',
        );
    };

    const handleDownloadJson = async () => {
        const bundle = await usecaserApi.exportProjectJson(project.id);
        triggerDownload(
            `${slugify(project.name)}.usecaser.json`,
            JSON.stringify(bundle, null, 2),
            'application/json;charset=utf-8',
        );
    };

    return (
        <Card padding={compact ? 'sm' : 'md'}>
            <div className="flex flex-col gap-4">
                <SectionHeader
                    microLabel="Output"
                    title="Markdown Spec"
                    description="Ready to paste into docs, Drive, or AI coding agent prompts."
                    actions={
                        <div className="flex flex-wrap items-center gap-2">
                            <Button
                                size="sm"
                                variant="primary"
                                icon={
                                    copied ? (
                                        <Check className="h-4 w-4" />
                                    ) : (
                                        <Copy className="h-4 w-4" />
                                    )
                                }
                                onClick={handleCopy}
                            >
                                {copied ? 'Copied' : 'Copy Markdown'}
                            </Button>
                            <Button
                                size="sm"
                                variant="secondary"
                                icon={<Download className="h-4 w-4" />}
                                onClick={handleDownloadMd}
                            >
                                .md
                            </Button>
                            <Button
                                size="sm"
                                variant="secondary"
                                icon={<FileJson className="h-4 w-4" />}
                                onClick={handleDownloadJson}
                            >
                                .json
                            </Button>
                        </div>
                    }
                />

                <Tabs
                    variant="pill"
                    value={groupBy}
                    onChange={setGroupBy}
                    ariaLabel="Markdown grouping"
                    items={[
                        { id: 'role', label: 'Group by User Type' },
                        { id: 'capability', label: 'Group by Capability' },
                    ]}
                />

                <pre className="max-h-[70vh] overflow-auto border border-hairline-dark bg-navy p-4 font-mono text-xs leading-relaxed text-on-dark whitespace-pre-wrap">
                    {markdown}
                </pre>
            </div>
        </Card>
    );
}
