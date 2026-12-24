import type { CapabilityRepository } from '../repositories/capability.repository';
import type { ScenarioRepository } from '../repositories/scenario.repository';
import type { UserTypeRepository } from '../repositories/user-type.repository';

export function seedStarterProjectData(params: {
    projectId: string;
    now: string;
    userTypeRepo: UserTypeRepository;
    capabilityRepo: CapabilityRepository;
    scenarioRepo: ScenarioRepository;
}): void {
    const { projectId, now, userTypeRepo, capabilityRepo, scenarioRepo } =
        params;

    const member = userTypeRepo.insert({
        id: crypto.randomUUID(),
        projectId,
        name: 'Customer',
        description: 'End user accessing core self-service flows',
        sortOrder: 0,
        now,
    });
    const admin = userTypeRepo.insert({
        id: crypto.randomUUID(),
        projectId,
        name: 'Admin',
        description: 'Operator managing users, billing, and moderation',
        sortOrder: 1,
        now,
    });

    const authCap = capabilityRepo.insert({
        id: crypto.randomUUID(),
        projectId,
        title: 'Manage account profile and password',
        notes: 'Requires active verified email address.',
        status: 'ready',
        sortOrder: 0,
        userTypeIds: [member.id, admin.id],
        now,
    });

    scenarioRepo.insert({
        id: crypto.randomUUID(),
        capabilityId: authCap.id,
        userTypeId: null,
        givenText: 'User is signed in on the Account page',
        whenText: 'User submits valid updated display name',
        thenText: 'Profile updates immediately and shows confirmation banner',
        sortOrder: 0,
        now,
    });
    scenarioRepo.insert({
        id: crypto.randomUUID(),
        capabilityId: authCap.id,
        userTypeId: null,
        givenText: '',
        whenText: 'User enters a weak password under 8 characters',
        thenText: 'Save is blocked with inline validation error',
        sortOrder: 1,
        now,
    });

    const adminCap = capabilityRepo.insert({
        id: crypto.randomUUID(),
        projectId,
        title: 'Suspend or restore a customer account',
        notes: 'Audit log records actor and reason.',
        status: 'draft',
        sortOrder: 1,
        userTypeIds: [admin.id],
        now,
    });

    scenarioRepo.insert({
        id: crypto.randomUUID(),
        capabilityId: adminCap.id,
        userTypeId: admin.id,
        givenText: 'Target account is currently active',
        whenText: 'Admin clicks Suspend and enters reason',
        thenText:
            'Sessions are invalidated and account status becomes Suspended',
        sortOrder: 0,
        now,
    });
}
