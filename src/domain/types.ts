/**
 * @fileoverview Core domain types for Contract Management Platform
 */

export type FieldType = 'text' | 'date' | 'signature' | 'checkbox';

/** Field coordinates for positioning */
export interface FieldPosition {
    x: number;
    y: number;
}

/** Blueprint field definition */
export interface BlueprintField {
    id: string;
    name: string;
    type: FieldType;
    required: boolean;
    position: FieldPosition;
    placeholder?: string;
    description?: string;
}

/** Blueprint template defining contract structure */
export interface Blueprint {
    id: string;
    name: string;
    description: string;
    fields: BlueprintField[];
    createdAt: string;
    updatedAt: string;
}

/**
 * Contract lifecycle status (FSM).
 * Flow: CREATED → APPROVED → SENT → SIGNED → LOCKED
 * REVOKED available from CREATED, APPROVED, or SENT states.
 */
export type ContractStatus = 'CREATED' | 'APPROVED' | 'SENT' | 'SIGNED' | 'LOCKED' | 'REVOKED';

/** Valid state transitions map */
export const LIFECYCLE_TRANSITIONS: Record<ContractStatus, ContractStatus[]> = {
    CREATED: ['APPROVED', 'REVOKED'],
    APPROVED: ['SENT', 'REVOKED'],
    SENT: ['SIGNED', 'REVOKED'],
    SIGNED: ['LOCKED'],
    LOCKED: [], // Terminal state
    REVOKED: [], // Terminal state
};

/** Status display configuration */
export const STATUS_CONFIG: Record<ContractStatus, {
    label: string;
    color: string;
    bgColor: string;
    description: string;
    group: 'Active' | 'Pending' | 'Signed' | 'Terminal';
}> = {
    CREATED: {
        label: 'Created',
        color: 'text-gray-700',
        bgColor: 'bg-gray-100',
        description: 'Contract has been created and can be edited',
        group: 'Active',
    },
    APPROVED: {
        label: 'Approved',
        color: 'text-blue-700',
        bgColor: 'bg-blue-100',
        description: 'Contract is approved and ready to send',
        group: 'Active',
    },
    SENT: {
        label: 'Sent',
        color: 'text-yellow-700',
        bgColor: 'bg-yellow-100',
        description: 'Contract has been sent for signing',
        group: 'Pending',
    },
    SIGNED: {
        label: 'Signed',
        color: 'text-purple-700',
        bgColor: 'bg-purple-100',
        description: 'Contract has been signed, pending lock',
        group: 'Signed',
    },
    LOCKED: {
        label: 'Locked',
        color: 'text-green-700',
        bgColor: 'bg-green-100',
        description: 'Contract is complete and locked',
        group: 'Terminal',
    },
    REVOKED: {
        label: 'Revoked',
        color: 'text-red-700',
        bgColor: 'bg-red-100',
        description: 'Contract has been revoked',
        group: 'Terminal',
    },
};

/** Status filter groups for dashboard */
export const STATUS_GROUPS = {
    All: ['CREATED', 'APPROVED', 'SENT', 'SIGNED', 'LOCKED', 'REVOKED'] as ContractStatus[],
    Active: ['CREATED', 'APPROVED'] as ContractStatus[],
    Pending: ['SENT'] as ContractStatus[],
    Signed: ['SIGNED', 'LOCKED'] as ContractStatus[],
};

export type StatusGroup = keyof typeof STATUS_GROUPS;

/** Field value stored in a contract */
export interface ContractFieldValue {
    fieldId: string;
    value: string | boolean | null;
}

/** Contract instance with field values and lifecycle status */
export interface Contract {
    id: string;
    blueprintId: string;
    name: string;
    status: ContractStatus;
    fieldValues: ContractFieldValue[];
    createdAt: string;
    updatedAt: string;
    approvedAt?: string;
    sentAt?: string;
    signedAt?: string;
    lockedAt?: string;
    revokedAt?: string;
}

export type ContractAction = 'edit' | 'approve' | 'send' | 'sign' | 'lock' | 'revoke' | 'view';

/** Returns available actions for a given contract status */
export function getAvailableActions(status: ContractStatus): ContractAction[] {
    const actions: ContractAction[] = ['view'];

    switch (status) {
        case 'CREATED':
            actions.push('edit', 'approve', 'revoke');
            break;
        case 'APPROVED':
            actions.push('send', 'revoke');
            break;
        case 'SENT':
            actions.push('sign', 'revoke');
            break;
        case 'SIGNED':
            actions.push('lock');
            break;
        // LOCKED and REVOKED have no actions (terminal)
    }

    return actions;
}

/** Checks if contract is editable */
export function isEditable(status: ContractStatus): boolean {
    return status === 'CREATED';
}

/** Checks if contract is in terminal state */
export function isTerminal(status: ContractStatus): boolean {
    return status === 'LOCKED' || status === 'REVOKED';
}

/** Checks if contract can be revoked */
export function canRevoke(status: ContractStatus): boolean {
    return status === 'CREATED' || status === 'APPROVED' || status === 'SENT';
}
