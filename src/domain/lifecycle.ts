/**
 * @fileoverview Contract lifecycle state machine operations
 */

import type { Contract, ContractStatus } from './types';
import { LIFECYCLE_TRANSITIONS } from './types';

/** Validates if a status transition is allowed */
export function isValidTransition(
    from: ContractStatus,
    to: ContractStatus
): boolean {
    return LIFECYCLE_TRANSITIONS[from].includes(to);
}

/** Returns valid next states from current state */
export function getNextStates(current: ContractStatus): ContractStatus[] {
    return LIFECYCLE_TRANSITIONS[current];
}

export type TransitionResult =
    | { success: true; contract: Contract }
    | { success: false; error: string };

/** Transitions contract to new status with validation */
export function transitionContract(
    contract: Contract,
    newStatus: ContractStatus
): TransitionResult {
    // Check if transition is valid
    if (!isValidTransition(contract.status, newStatus)) {
        return {
            success: false,
            error: `Invalid transition: Cannot move from ${contract.status} to ${newStatus}`,
        };
    }

    const now = new Date().toISOString();
    const updatedContract: Contract = {
        ...contract,
        status: newStatus,
        updatedAt: now,
    };

    // Set specific timestamps based on new status
    switch (newStatus) {
        case 'APPROVED':
            updatedContract.approvedAt = now;
            break;
        case 'SENT':
            updatedContract.sentAt = now;
            break;
        case 'SIGNED':
            updatedContract.signedAt = now;
            break;
        case 'LOCKED':
            updatedContract.lockedAt = now;
            break;
        case 'REVOKED':
            updatedContract.revokedAt = now;
            break;
    }

    return { success: true, contract: updatedContract };
}

/** Approves a created contract */
export function approveContract(contract: Contract): TransitionResult {
    if (contract.status !== 'CREATED') {
        return {
            success: false,
            error: 'Only created contracts can be approved',
        };
    }
    return transitionContract(contract, 'APPROVED');
}

/** Sends an approved contract */
export function sendContract(contract: Contract): TransitionResult {
    if (contract.status !== 'APPROVED') {
        return {
            success: false,
            error: 'Only approved contracts can be sent',
        };
    }
    return transitionContract(contract, 'SENT');
}

/** Signs a sent contract */
export function signContract(contract: Contract): TransitionResult {
    if (contract.status !== 'SENT') {
        return {
            success: false,
            error: 'Only sent contracts can be signed',
        };
    }
    return transitionContract(contract, 'SIGNED');
}

/** Locks a signed contract (final state) */
export function lockContract(contract: Contract): TransitionResult {
    if (contract.status !== 'SIGNED') {
        return {
            success: false,
            error: 'Only signed contracts can be locked',
        };
    }
    return transitionContract(contract, 'LOCKED');
}

/** Revokes a contract */
export function revokeContract(contract: Contract): TransitionResult {
    const canRevoke = ['CREATED', 'APPROVED', 'SENT'].includes(contract.status);
    if (!canRevoke) {
        return {
            success: false,
            error: 'Only created, approved, or sent contracts can be revoked',
        };
    }
    return transitionContract(contract, 'REVOKED');
}

/** Checks if contract field values can be updated */
export function canUpdateContract(contract: Contract): boolean {
    return contract.status === 'CREATED';
}

/** Updates contract field values */
export function updateContractFields(
    contract: Contract,
    fieldValues: Contract['fieldValues']
): TransitionResult {
    if (!canUpdateContract(contract)) {
        return {
            success: false,
            error: `Cannot update contract in ${contract.status} status. Only CREATED contracts can be edited.`,
        };
    }

    return {
        success: true,
        contract: {
            ...contract,
            fieldValues,
            updatedAt: new Date().toISOString(),
        },
    };
}
