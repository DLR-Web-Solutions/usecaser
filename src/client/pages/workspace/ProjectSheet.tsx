import { useEffect, useState, type ChangeEvent } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Trash2, Upload } from 'lucide-react';
import type { ProjectModel } from '@/client/adapters/project.adapter';
import {
    Alert,
    Button,
    Checkbox,
    Input,
    SectionHeader,
    Sheet,
    Textarea,
} from '@/client/components/ui';
import { usecaserApi } from '@/client/services/usecaser.api';
import { createProjectSchema } from '@/shared/schemas';

export type ProjectSheetMode = 'create' | 'manage' | null;

export interface ProjectSheetProps {
    mode: ProjectSheetMode;
    project: ProjectModel | null;
    busy: boolean;
    onClose: () => void;
    onRunMutation: (action: () => Promise<string | void>) => Promise<void>;
}

interface ProjectFormValues {
    name: string;
    description: string;
    seedStarter: boolean;
}

export function ProjectSheet({
    mode,
    project,
    busy,
    onClose,
    onRunMutation,
}: ProjectSheetProps) {
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [importError, setImportError] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<ProjectFormValues>({
        resolver: zodResolver(createProjectSchema),
        defaultValues: { name: '', description: '', seedStarter: true },
    });

    useEffect(() => {
        setConfirmDelete(false);
        setImportError(null);
        if (mode === 'manage' && project) {
            reset({
                name: project.name,
                description: project.description,
                seedStarter: false,
            });
        } else if (mode === 'create') {
            reset({ name: '', description: '', seedStarter: true });
        }
    }, [mode, project, reset]);

    const onSubmit = async (values: ProjectFormValues) => {
        if (mode === 'create') {
            await onRunMutation(async () => {
                const created = await usecaserApi.createProject(values);
                return created.id;
            });
            onClose();
            return;
        }
        if (mode === 'manage' && project) {
            await onRunMutation(async () => {
                await usecaserApi.updateProject(project.id, {
                    name: values.name,
                    description: values.description,
                });
            });
            onClose();
        }
    };

    const handleImportFile = async (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;
        setImportError(null);
        try {
            const parsed: unknown = JSON.parse(await file.text());
            await onRunMutation(async () => {
                const created = await usecaserApi.importProject(parsed);
                return created.id;
            });
            onClose();
        } catch (err) {
            setImportError(
                err instanceof Error ? err.message : 'Invalid JSON file',
            );
        } finally {
            event.target.value = '';
        }
    };

    const handleDeleteProject = async () => {
        if (!project) return;
        await onRunMutation(() => usecaserApi.deleteProject(project.id));
        onClose();
    };

    return (
        <Sheet
            open={mode !== null}
            onClose={onClose}
            title={mode === 'create' ? 'New Project' : 'Project Settings'}
            description={
                mode === 'create'
                    ? 'Create a fresh spec or import an existing JSON bundle.'
                    : 'Rename, update summary, or delete this project.'
            }
        >
            <div className="flex flex-col gap-6">
                <form
                    noValidate
                    onSubmit={handleSubmit(onSubmit)}
                    className="flex flex-col gap-4"
                >
                    <Input
                        label="Project Name"
                        placeholder="e.g., Paupahan Property Manager"
                        error={errors.name?.message}
                        {...register('name')}
                    />
                    <Textarea
                        label="Short Description"
                        placeholder="Optional context for developers and AI agents"
                        error={errors.description?.message}
                        {...register('description')}
                    />
                    {mode === 'create' ? (
                        <Checkbox
                            label="Include starter User Types & example scenario"
                            description="Seeds Customer + Admin with sample capabilities so you can edit immediately."
                            {...register('seedStarter')}
                        />
                    ) : null}
                    <div className="flex items-center gap-2">
                        <Button type="submit" loading={busy}>
                            {mode === 'create'
                                ? 'Create Project'
                                : 'Save Changes'}
                        </Button>
                        <Button variant="secondary" onClick={onClose}>
                            Cancel
                        </Button>
                    </div>
                </form>

                <div className="flex flex-col gap-3 border-t border-hairline pt-5">
                    <SectionHeader
                        microLabel="Portable JSON"
                        title="Import Project From JSON"
                        description="Restore or clone a project exported from Usecaser."
                    />
                    {importError ? (
                        <Alert tone="danger">{importError}</Alert>
                    ) : null}
                    <label className="inline-flex cursor-pointer items-center gap-2 border border-hairline-strong bg-surface px-3.5 py-2 text-sm font-medium text-ink hover:bg-surface-subtle">
                        <Upload className="h-4 w-4" />
                        <span>Choose .json export file</span>
                        <input
                            type="file"
                            accept="application/json,.json"
                            className="sr-only"
                            onChange={handleImportFile}
                        />
                    </label>
                </div>

                {mode === 'manage' && project ? (
                    <div className="flex flex-col gap-3 border-t border-hairline pt-5">
                        <SectionHeader
                            microLabel="Danger Zone"
                            title="Delete Project"
                            description="Removes all user types, capabilities, and scenarios permanently."
                        />
                        {confirmDelete ? (
                            <div className="flex flex-wrap items-center gap-2">
                                <Button
                                    variant="danger"
                                    loading={busy}
                                    icon={<Trash2 className="h-4 w-4" />}
                                    onClick={handleDeleteProject}
                                >
                                    Confirm Delete "{project.name}"
                                </Button>
                                <Button
                                    variant="secondary"
                                    onClick={() => setConfirmDelete(false)}
                                >
                                    Keep Project
                                </Button>
                            </div>
                        ) : (
                            <div>
                                <Button
                                    variant="danger"
                                    size="sm"
                                    icon={<Trash2 className="h-4 w-4" />}
                                    onClick={() => setConfirmDelete(true)}
                                >
                                    Delete Project
                                </Button>
                            </div>
                        )}
                    </div>
                ) : null}
            </div>
        </Sheet>
    );
}
