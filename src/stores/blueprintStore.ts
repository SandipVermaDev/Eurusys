/**
 * Blueprint Store
 * 
 * Manages blueprint CRUD operations with localStorage persistence.
 * Blueprints are templates that define contract structure.
 */

import { create } from 'zustand';
import { v4 as uuid } from 'uuid';
import type { Blueprint, BlueprintField } from '../domain/types';
import { loadFromStorage, saveToStorage, STORAGE_KEYS } from './storage';

// ============================================================================
// Store Types
// ============================================================================

interface BlueprintState {
    blueprints: Blueprint[];
    isLoading: boolean;
    error: string | null;
}

interface BlueprintActions {
    // CRUD operations
    createBlueprint: (data: CreateBlueprintInput) => Blueprint;
    updateBlueprint: (id: string, data: UpdateBlueprintInput) => Blueprint | null;
    deleteBlueprint: (id: string) => boolean;
    getBlueprint: (id: string) => Blueprint | undefined;

    // Field operations
    addField: (blueprintId: string, field: Omit<BlueprintField, 'id'>) => Blueprint | null;
    updateField: (blueprintId: string, fieldId: string, field: Partial<BlueprintField>) => Blueprint | null;
    removeField: (blueprintId: string, fieldId: string) => Blueprint | null;
    reorderFields: (blueprintId: string, fieldIds: string[]) => Blueprint | null;

    // Utility
    clearError: () => void;
}

export type BlueprintStore = BlueprintState & BlueprintActions;

// ============================================================================
// Input Types
// ============================================================================

export interface CreateBlueprintInput {
    name: string;
    description: string;
    fields?: Omit<BlueprintField, 'id'>[];
}

export interface UpdateBlueprintInput {
    name?: string;
    description?: string;
}

// ============================================================================
// Store Implementation
// ============================================================================

export const useBlueprintStore = create<BlueprintStore>((set, get) => {
    // Initialize from localStorage
    const initialBlueprints = loadFromStorage<Blueprint[]>(STORAGE_KEYS.BLUEPRINTS, []);

    // Helper to persist changes
    const persist = (blueprints: Blueprint[]) => {
        saveToStorage(STORAGE_KEYS.BLUEPRINTS, blueprints);
    };

    return {
        // State
        blueprints: initialBlueprints,
        isLoading: false,
        error: null,

        // CRUD Operations
        createBlueprint: (data) => {
            const now = new Date().toISOString();
            const newBlueprint: Blueprint = {
                id: uuid(),
                name: data.name,
                description: data.description,
                fields: (data.fields || []).map((f) => ({ ...f, id: uuid() })),
                createdAt: now,
                updatedAt: now,
            };

            set((state) => {
                const updated = [...state.blueprints, newBlueprint];
                persist(updated);
                return { blueprints: updated };
            });

            return newBlueprint;
        },

        updateBlueprint: (id, data) => {
            const { blueprints } = get();
            const index = blueprints.findIndex((b) => b.id === id);

            if (index === -1) {
                set({ error: 'Blueprint not found' });
                return null;
            }

            const updated: Blueprint = {
                ...blueprints[index],
                ...data,
                updatedAt: new Date().toISOString(),
            };

            const newBlueprints = [...blueprints];
            newBlueprints[index] = updated;

            set({ blueprints: newBlueprints, error: null });
            persist(newBlueprints);

            return updated;
        },

        deleteBlueprint: (id) => {
            const { blueprints } = get();
            const filtered = blueprints.filter((b) => b.id !== id);

            if (filtered.length === blueprints.length) {
                set({ error: 'Blueprint not found' });
                return false;
            }

            set({ blueprints: filtered, error: null });
            persist(filtered);

            return true;
        },

        getBlueprint: (id) => {
            return get().blueprints.find((b) => b.id === id);
        },

        // Field Operations
        addField: (blueprintId, fieldData) => {
            const { blueprints } = get();
            const blueprint = blueprints.find((b) => b.id === blueprintId);

            if (!blueprint) {
                set({ error: 'Blueprint not found' });
                return null;
            }

            const newField: BlueprintField = {
                ...fieldData,
                id: uuid(),
            };

            const updated: Blueprint = {
                ...blueprint,
                fields: [...blueprint.fields, newField],
                updatedAt: new Date().toISOString(),
            };

            const index = blueprints.findIndex((b) => b.id === blueprintId);
            const newBlueprints = [...blueprints];
            newBlueprints[index] = updated;

            set({ blueprints: newBlueprints, error: null });
            persist(newBlueprints);

            return updated;
        },

        updateField: (blueprintId, fieldId, fieldData) => {
            const { blueprints } = get();
            const blueprint = blueprints.find((b) => b.id === blueprintId);

            if (!blueprint) {
                set({ error: 'Blueprint not found' });
                return null;
            }

            const fieldIndex = blueprint.fields.findIndex((f: BlueprintField) => f.id === fieldId);
            if (fieldIndex === -1) {
                set({ error: 'Field not found' });
                return null;
            }

            const updatedFields = [...blueprint.fields];
            updatedFields[fieldIndex] = { ...updatedFields[fieldIndex], ...fieldData };

            const updated: Blueprint = {
                ...blueprint,
                fields: updatedFields,
                updatedAt: new Date().toISOString(),
            };

            const index = blueprints.findIndex((b) => b.id === blueprintId);
            const newBlueprints = [...blueprints];
            newBlueprints[index] = updated;

            set({ blueprints: newBlueprints, error: null });
            persist(newBlueprints);

            return updated;
        },

        removeField: (blueprintId, fieldId) => {
            const { blueprints } = get();
            const blueprint = blueprints.find((b) => b.id === blueprintId);

            if (!blueprint) {
                set({ error: 'Blueprint not found' });
                return null;
            }

            const updated: Blueprint = {
                ...blueprint,
                fields: blueprint.fields.filter((f: BlueprintField) => f.id !== fieldId),
                updatedAt: new Date().toISOString(),
            };

            const index = blueprints.findIndex((b) => b.id === blueprintId);
            const newBlueprints = [...blueprints];
            newBlueprints[index] = updated;

            set({ blueprints: newBlueprints, error: null });
            persist(newBlueprints);

            return updated;
        },

        reorderFields: (blueprintId, fieldIds) => {
            const { blueprints } = get();
            const blueprint = blueprints.find((b) => b.id === blueprintId);

            if (!blueprint) {
                set({ error: 'Blueprint not found' });
                return null;
            }

            const fieldMap = new Map(blueprint.fields.map((f: BlueprintField) => [f.id, f]));
            const reorderedFields = fieldIds
                .map((id) => fieldMap.get(id))
                .filter((f): f is BlueprintField => f !== undefined);

            const updated: Blueprint = {
                ...blueprint,
                fields: reorderedFields,
                updatedAt: new Date().toISOString(),
            };

            const index = blueprints.findIndex((b) => b.id === blueprintId);
            const newBlueprints = [...blueprints];
            newBlueprints[index] = updated;

            set({ blueprints: newBlueprints, error: null });
            persist(newBlueprints);

            return updated;
        },

        // Utility
        clearError: () => set({ error: null }),
    };
});
