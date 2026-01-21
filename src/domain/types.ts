/**
 * Domain Types for Contract Management Platform
 * 
 * This module defines the core domain models following clean architecture principles.
 * Blueprint and Contract are separate entities with distinct responsibilities.
 */

// ============================================================================
// Field Types
// ============================================================================

export type FieldType = 'text' | 'date' | 'signature' | 'checkbox';

/**
 * Field Position for placement on page
 */
export interface FieldPosition {
    x: number;
    y: number;
}

/**
 * Blueprint Field Definition
 * Defines the structure and validation rules for a field
 */
export interface BlueprintField {
    id: string;
    name: string;
    type: FieldType;
    required: boolean;
    position: FieldPosition;
    placeholder?: string;
    description?: string;
}

// ============================================================================
// Blueprint Model
// ============================================================================

/**
 * Blueprint
 * A template that defines the structure of a contract.
 * Contains field definitions only - no values.
 */
export interface Blueprint {
    id: string;
    name: string;
    description: string;
    fields: BlueprintField[];
    createdAt: string;
    updatedAt: string;
}

// ============================================================================
// Contract Lifecycle
// ============================================================================

/**
 * Contract Lifecycle Status
 * Implemented as a finite state machine with defined transitions:
 * 
 * CREATED → APPROVED → SENT → SIGNED → LOCKED
 *    ↓         ↓        ↓
 * REVOKED   REVOKED  REVOKED
 * 
 * - CREATED: Initial state, contract can be edited
 * - APPROVED: Contract is approved, ready to send
 * - SENT: Contract has been sent to recipient
 * - SIGNED: Contract has been signed
 * - LOCKED: Contract is complete and read-only (terminal)
 * - REVOKED: Contract is cancelled (terminal) - can happen after CREATED, APPROVED, or SENT
 */
export type ContractStatus = 'CREATED' | 'APPROVED' | 'SENT' | 'SIGNED' | 'LOCKED' | 'REVOKED';

/**
 * Valid lifecycle transitions
 * Enforces the state machine rules - no skipping steps
 */
export const LIFECYCLE_TRANSITIONS: Record<ContractStatus, ContractStatus[]> = {
    CREATED: ['APPROVED', 'REVOKED'],
    APPROVED: ['SENT', 'REVOKED'],
    SENT: ['SIGNED', 'REVOKED'],
    SIGNED: ['LOCKED'],
    LOCKED: [], // Terminal state
    REVOKED: [], // Terminal state
};

/**
 * Status metadata for UI display
 */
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

/**
 * Status filter groups for dashboard
 */
export const STATUS_GROUPS = {
    All: ['CREATED', 'APPROVED', 'SENT', 'SIGNED', 'LOCKED', 'REVOKED'] as ContractStatus[],
    Active: ['CREATED', 'APPROVED'] as ContractStatus[],
    Pending: ['SENT'] as ContractStatus[],
    Signed: ['SIGNED', 'LOCKED'] as ContractStatus[],
};

export type StatusGroup = keyof typeof STATUS_GROUPS;

// ============================================================================
// Contract Model
// ============================================================================

/**
 * Contract Field Value
 * Stores the actual value for a blueprint field
 */
export interface ContractFieldValue {
    fieldId: string;
    value: string | boolean | null;
}

/**
 * Contract
 * An instance of a blueprint with filled values and lifecycle status.
 */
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

// ============================================================================
// UI Action Types
// ============================================================================

/**
 * Available actions based on contract status
 * UI should derive available actions from the lifecycle state
 */
export type ContractAction = 'edit' | 'approve' | 'send' | 'sign' | 'lock' | 'revoke' | 'view';

/**
 * Get available actions for a contract based on its status
 */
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

/**
 * Check if a contract is editable (only in CREATED status)
 */
export function isEditable(status: ContractStatus): boolean {
    return status === 'CREATED';
}

/**
 * Check if a contract is in a terminal state
 */
export function isTerminal(status: ContractStatus): boolean {
    return status === 'LOCKED' || status === 'REVOKED';
}

/**
 * Check if a contract can be revoked
 */
export function canRevoke(status: ContractStatus): boolean {
    return status === 'CREATED' || status === 'APPROVED' || status === 'SENT';
}
