import {
    capabilityStatusLabel,
    type CapabilityDTO,
    type ProjectBundle,
    type ScenarioDTO,
    type UserTypeDTO,
} from './schemas';

export interface MarkdownRenderOptions {
    groupBy?: 'role' | 'capability';
}

function formatScenarioLine(
    scenario: ScenarioDTO,
    roleMap: Map<string, UserTypeDTO>,
    includeRoleBadge: boolean,
): string {
    const parts: string[] = [];
    if (includeRoleBadge && scenario.userTypeId) {
        const scopedRole = roleMap.get(scenario.userTypeId);
        if (scopedRole) {
            parts.push(`[Only: ${scopedRole.name}]`);
        }
    }
    if (scenario.givenText.trim().length > 0) {
        parts.push(`**Given** ${scenario.givenText.trim()}`);
    }
    parts.push(`**When** ${scenario.whenText.trim()}`);
    parts.push(`→ **Then** ${scenario.thenText.trim()}`);
    return `- ${parts.join(' ')}`;
}

function renderRoleSection(
    role: UserTypeDTO,
    capabilities: CapabilityDTO[],
    roleMap: Map<string, UserTypeDTO>,
): string[] {
    const lines: string[] = [`## User Type: ${role.name}`, ''];
    if (role.description.trim()) {
        lines.push(`> ${role.description.trim()}`, '');
    }

    const roleCaps = capabilities.filter((cap) =>
        cap.userTypeIds.includes(role.id),
    );
    if (roleCaps.length === 0) {
        lines.push('_No capabilities defined for this user type yet._', '');
        return lines;
    }

    for (const cap of roleCaps) {
        const otherRoles = cap.userTypeIds
            .filter((id) => id !== role.id)
            .map((id) => roleMap.get(id)?.name)
            .filter((name): name is string => Boolean(name));

        const sharedSuffix =
            otherRoles.length > 0
                ? ` · _Shared with: ${otherRoles.join(', ')}_`
                : '';

        lines.push(
            `### ${cap.title} (${capabilityStatusLabel[cap.status]})${sharedSuffix}`,
            '',
        );
        if (cap.notes.trim()) {
            lines.push(cap.notes.trim(), '');
        }

        const visibleScenarios = cap.scenarios.filter(
            (sc) => sc.userTypeId === null || sc.userTypeId === role.id,
        );
        if (visibleScenarios.length === 0) {
            lines.push('- _No "When..." scenarios added yet._', '');
        } else {
            for (const sc of visibleScenarios) {
                lines.push(formatScenarioLine(sc, roleMap, false));
            }
            lines.push('');
        }
    }

    return lines;
}

function renderCapabilitySection(
    cap: CapabilityDTO,
    roleMap: Map<string, UserTypeDTO>,
): string[] {
    const assignedRoles = cap.userTypeIds
        .map((id) => roleMap.get(id)?.name)
        .filter((name): name is string => Boolean(name));

    const lines: string[] = [
        `## ${cap.title} (${capabilityStatusLabel[cap.status]})`,
        '',
        `**User Types:** ${assignedRoles.join(', ') || 'None'}`,
        '',
    ];

    if (cap.notes.trim()) {
        lines.push(cap.notes.trim(), '');
    }

    if (cap.scenarios.length === 0) {
        lines.push('- _No "When..." scenarios added yet._', '');
        return lines;
    }

    for (const sc of cap.scenarios) {
        lines.push(formatScenarioLine(sc, roleMap, true));
    }
    lines.push('');
    return lines;
}

export function renderProjectMarkdown(
    project: ProjectBundle,
    options: MarkdownRenderOptions = {},
): string {
    const groupBy = options.groupBy ?? 'role';
    const roleMap = new Map<string, UserTypeDTO>(
        project.userTypes.map((role) => [role.id, role]),
    );
    const totalScenarios = project.capabilities.reduce(
        (acc, cap) => acc + cap.scenarios.length,
        0,
    );

    const lines: string[] = [`# ${project.name}`, ''];
    if (project.description.trim()) {
        lines.push(project.description.trim(), '');
    }
    lines.push(
        `_User Types: ${project.userTypes.length} · Capabilities: ${project.capabilities.length} · Scenarios: ${totalScenarios}_`,
        '',
        '---',
        '',
    );

    if (groupBy === 'capability') {
        if (project.capabilities.length === 0) {
            lines.push('_No capabilities defined yet._', '');
        } else {
            for (const cap of project.capabilities) {
                lines.push(...renderCapabilitySection(cap, roleMap));
            }
        }
        return lines.join('\n').trimEnd() + '\n';
    }

    if (project.userTypes.length === 0) {
        lines.push('_No user types defined yet._', '');
    } else {
        for (const role of project.userTypes) {
            lines.push(
                ...renderRoleSection(role, project.capabilities, roleMap),
            );
        }
    }

    return lines.join('\n').trimEnd() + '\n';
}
