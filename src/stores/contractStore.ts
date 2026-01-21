/**
 * Contract Store
 * 
 * Manages contract CRUD operations and lifecycle transitions.
 * All lifecycle operations are delegated to the domain lifecycle module.
 * 
 * Lifecycle: CREATED → APPROVED → SENT → SIGNED → LOCKED
 *            (REVOKED can occur from CREATED, APPROVED, or SENT)
 */

import { create } from 'zustand';
import { v4 as uuid } from 'uuid';
import type { Contract, ContractFieldValue, ContractStatus, Blueprint, StatusGroup } from '../domain/types';
import { STATUS_GROUPS } from '../domain/types';
import {
    approveContract,
    sendContract,
    signContract,
    lockContract,
    revokeContract,
    updateContractFields,
    canUpdateContract,
} from '../domain/lifecycle';
import { loadFromStorage, saveToStorage, STORAGE_KEYS } from './storage';

// ============================================================================
// Store Types
// ============================================================================

interface ContractState {
    contracts: Contract[];
    isLoading: boolean;
    error: string | null;
}

interface ContractActions {
    // CRUD operations
    createContract: (data: CreateContractInput) => Contract;
    updateContract: (id: string, fieldValues: ContractFieldValue[]) => Contract | null;
    deleteContract: (id: string) => boolean;
    getContract: (id: string) => Contract | undefined;
    getContractsByBlueprint: (blueprintId: string) => Contract[];
    getContractsByStatus: (status: ContractStatus) => Contract[];
    getContractsByGroup: (group: StatusGroup) => Contract[];

    // Lifecycle operations
    approve: (id: string) => Contract | null;
    send: (id: string) => Contract | null;
    sign: (id: string) => Contract | null;
    lock: (id: string) => Contract | null;
    revoke: (id: string) => Contract | null;

    // Utility
    clearError: () => void;
    canEdit: (id: string) => boolean;
}

export type ContractStore = ContractState & ContractActions;

// ============================================================================
// Input Types
// ============================================================================

export interface CreateContractInput {
    name: string;
    blueprint: Blueprint;
    initialValues?: ContractFieldValue[];
}

// ============================================================================
// Store Implementation
// ============================================================================

export const useContractStore = create<ContractStore>((set, get) => {
    // Initialize from localStorage
    const initialContracts = loadFromStorage<Contract[]>(STORAGE_KEYS.CONTRACTS, []);

    // Helper to persist changes
    const persist = (contracts: Contract[]) => {
        saveToStorage(STORAGE_KEYS.CONTRACTS, contracts);
    };

    // Helper to update a contract in the store
    const updateInStore = (updatedContract: Contract) => {
        set((state) => {
            const index = state.contracts.findIndex((c) => c.id === updatedContract.id);
            if (index === -1) return state;

            const newContracts = [...state.contracts];
            newContracts[index] = updatedContract;
            persist(newContracts);
            return { contracts: newContracts, error: null };
        });
    };

    return {
        // State
        contracts: initialContracts,
        isLoading: false,
        error: null,

        // CRUD Operations
        createContract: (data) => {
            const now = new Date().toISOString();

            // Initialize field values from blueprint
            const fieldValues: ContractFieldValue[] = data.blueprint.fields.map((field) => {
                // Check if there's an initial value provided
                const initialValue = data.initialValues?.find((v) => v.fieldId === field.id);
                return {
                    fieldId: field.id,
                    value: initialValue?.value ?? null,
                };
            });

            const newContract: Contract = {
                id: uuid(),
                blueprintId: data.blueprint.id,
                name: data.name,
                status: 'CREATED', // All contracts start as CREATED
                fieldValues,
                createdAt: now,
                updatedAt: now,
            };

            set((state) => {
                const updated = [...state.contracts, newContract];
                persist(updated);
                return { contracts: updated };
            });

            return newContract;
        },

        updateContract: (id, fieldValues) => {
            const { contracts } = get();
            const contract = contracts.find((c) => c.id === id);

            if (!contract) {
                set({ error: 'Contract not found' });
                return null;
            }

            // Use domain logic to validate and update
            const result = updateContractFields(contract, fieldValues);

            if (!result.success) {
                set({ error: result.error });
                return null;
            }

            updateInStore(result.contract);
            return result.contract;
        },

        deleteContract: (id) => {
            const { contracts } = get();
            const contract = contracts.find((c) => c.id === id);

            if (!contract) {
                set({ error: 'Contract not found' });
                return false;
            }

            // Only allow deleting CREATED contracts
            if (contract.status !== 'CREATED') {
                set({ error: 'Only created contracts can be deleted' });
                return false;
            }

            const filtered = contracts.filter((c) => c.id !== id);
            set({ contracts: filtered, error: null });
            persist(filtered);

            return true;
        },

        getContract: (id) => {
            return get().contracts.find((c) => c.id === id);
        },

        getContractsByBlueprint: (blueprintId) => {
            return get().contracts.filter((c) => c.blueprintId === blueprintId);
        },

        getContractsByStatus: (status) => {
            return get().contracts.filter((c) => c.status === status);
        },

        getContractsByGroup: (group) => {
            const statuses = STATUS_GROUPS[group];
            return get().contracts.filter((c) => statuses.includes(c.status));
        },

        // Lifecycle Operations
        approve: (id) => {
            const { contracts } = get();
            const contract = contracts.find((c) => c.id === id);

            if (!contract) {
                set({ error: 'Contract not found' });
                return null;
            }

            const result = approveContract(contract);

            if (!result.success) {
                set({ error: result.error });
                return null;
            }

            updateInStore(result.contract);
            return result.contract;
        },

        send: (id) => {
            const { contracts } = get();
            const contract = contracts.find((c) => c.id === id);

            if (!contract) {
                set({ error: 'Contract not found' });
                return null;
            }

            const result = sendContract(contract);

            if (!result.success) {
                set({ error: result.error });
                return null;
            }

            updateInStore(result.contract);
            return result.contract;
        },

        sign: (id) => {
            const { contracts } = get();
            const contract = contracts.find((c) => c.id === id);

            if (!contract) {
                set({ error: 'Contract not found' });
                return null;
            }

            const result = signContract(contract);

            if (!result.success) {
                set({ error: result.error });
                return null;
            }

            updateInStore(result.contract);
            return result.contract;
        },

        lock: (id) => {
            const { contracts } = get();
            const contract = contracts.find((c) => c.id === id);

            if (!contract) {
                set({ error: 'Contract not found' });
                return null;
            }

            const result = lockContract(contract);

            if (!result.success) {
                set({ error: result.error });
                return null;
            }

            updateInStore(result.contract);
            return result.contract;
        },

        revoke: (id) => {
            const { contracts } = get();
            const contract = contracts.find((c) => c.id === id);

            if (!contract) {
                set({ error: 'Contract not found' });
                return null;
            }

            const result = revokeContract(contract);

            if (!result.success) {
                set({ error: result.error });
                return null;
            }

            updateInStore(result.contract);
            return result.contract;
        },

        // Utility
        clearError: () => set({ error: null }),

        canEdit: (id) => {
            const contract = get().contracts.find((c) => c.id === id);
            return contract ? canUpdateContract(contract) : false;
        },
    };
});
