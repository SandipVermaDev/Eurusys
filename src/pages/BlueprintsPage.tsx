/**
 * Blueprints Page
 * Main page for managing blueprints - uses reusable BlueprintCard component
 */

import { useState } from 'react';
import { format } from 'date-fns';
import type { Blueprint, BlueprintField, Contract } from '../domain';
import { useBlueprintStore, useContractStore } from '../stores';
import {
    BlueprintCard,
    BlueprintForm,
    PageHeader,
    Button,
    Card,
    CardHeader,
    CardContent,
    Modal,
    EmptyState,
    Badge,
} from '../components';

type ViewMode = 'list' | 'create' | 'edit' | 'view';

interface BlueprintsPageProps {
    onUseBlueprint?: (blueprint: Blueprint) => void;
}

export function BlueprintsPage({ onUseBlueprint }: BlueprintsPageProps) {
    const [viewMode, setViewMode] = useState<ViewMode>('list');
    const [selectedBlueprint, setSelectedBlueprint] = useState<Blueprint | null>(null);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    const {
        blueprints,
        createBlueprint,
        updateBlueprint,
        deleteBlueprint,
        error,
        clearError,
    } = useBlueprintStore();

    const { contracts } = useContractStore();

    const getContractCount = (blueprintId: string) => {
        return contracts.filter((c: Contract) => c.blueprintId === blueprintId).length;
    };

    const handleCreateBlueprint = (data: { name: string; description: string; fields: Omit<BlueprintField, 'id'>[] }) => {
        createBlueprint(data);
        setViewMode('list');
    };

    const handleUpdateBlueprint = (data: { name: string; description: string; fields: Omit<BlueprintField, 'id'>[] }) => {
        if (selectedBlueprint) {
            updateBlueprint(selectedBlueprint.id, data);
            setViewMode('list');
            setSelectedBlueprint(null);
        }
    };

    const handleDeleteBlueprint = () => {
        if (selectedBlueprint) {
            deleteBlueprint(selectedBlueprint.id);
            setIsDeleteModalOpen(false);
            setSelectedBlueprint(null);
        }
    };

    const handleEdit = (blueprint: Blueprint) => {
        setSelectedBlueprint(blueprint);
        setViewMode('edit');
    };

    const handleView = (blueprint: Blueprint) => {
        setSelectedBlueprint(blueprint);
        setViewMode('view');
    };

    const handleDelete = (blueprint: Blueprint) => {
        setSelectedBlueprint(blueprint);
        setIsDeleteModalOpen(true);
    };

    // Helper functions for field display
    const getFieldTypeLabel = (type: BlueprintField['type']) => {
        const labels: Record<BlueprintField['type'], string> = {
            text: 'Text',
            date: 'Date',
            signature: 'Signature',
            checkbox: 'Checkbox',
        };
        return labels[type];
    };

    const getFieldTypeBadgeVariant = (type: BlueprintField['type']): 'primary' | 'success' | 'warning' | 'danger' => {
        const variants: Record<BlueprintField['type'], 'primary' | 'success' | 'warning' | 'danger'> = {
            text: 'primary',
            date: 'success',
            signature: 'warning',
            checkbox: 'danger',
        };
        return variants[type];
    };

    // Error notification
    if (error) {
        console.error('Blueprint error:', error);
        setTimeout(clearError, 5000);
    }

    // List view - uses reusable BlueprintCard component
    if (viewMode === 'list') {
        return (
            <div>
                <PageHeader
                    title="Blueprints"
                    action={
                        <Button onClick={() => setViewMode('create')}>
                            + Create Blueprint
                        </Button>
                    }
                />

                {error && (
                    <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
                        {error}
                        <button onClick={clearError} className="ml-2 text-red-500 hover:text-red-700">
                            ×
                        </button>
                    </div>
                )}

                {blueprints.length === 0 ? (
                    <EmptyState
                        title="No blueprints yet"
                        description="Create your first blueprint to start generating contracts."
                        action={
                            <Button onClick={() => setViewMode('create')}>
                                Create Blueprint
                            </Button>
                        }
                    />
                ) : (
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {blueprints.map((blueprint: Blueprint) => (
                            <BlueprintCard
                                key={blueprint.id}
                                blueprint={blueprint}
                                contractCount={getContractCount(blueprint.id)}
                                onView={() => handleView(blueprint)}
                                onEdit={() => handleEdit(blueprint)}
                                onUse={onUseBlueprint ? () => onUseBlueprint(blueprint) : undefined}
                                onDelete={() => handleDelete(blueprint)}
                            />
                        ))}
                    </div>
                )}

                {/* Delete confirmation modal */}
                <Modal
                    isOpen={isDeleteModalOpen}
                    onClose={() => setIsDeleteModalOpen(false)}
                    title="Delete Blueprint"
                >
                    <p className="text-gray-600 mb-4">
                        Are you sure you want to delete "{selectedBlueprint?.name}"?
                        {getContractCount(selectedBlueprint?.id || '') > 0 && (
                            <span className="text-red-500 block mt-2">
                                Warning: This blueprint has {getContractCount(selectedBlueprint?.id || '')} associated contract(s).
                            </span>
                        )}
                    </p>
                    <div className="flex justify-end gap-3">
                        <Button variant="secondary" onClick={() => setIsDeleteModalOpen(false)}>
                            Cancel
                        </Button>
                        <Button variant="danger" onClick={handleDeleteBlueprint}>
                            Delete
                        </Button>
                    </div>
                </Modal>
            </div>
        );
    }

    // Create view
    if (viewMode === 'create') {
        return (
            <div>
                <PageHeader title="Create Blueprint" />
                <Card>
                    <CardContent>
                        <BlueprintForm
                            onSubmit={handleCreateBlueprint}
                            onCancel={() => setViewMode('list')}
                        />
                    </CardContent>
                </Card>
            </div>
        );
    }

    // Edit view
    if (viewMode === 'edit' && selectedBlueprint) {
        return (
            <div>
                <PageHeader title={`Edit: ${selectedBlueprint.name}`} />
                <Card>
                    <CardContent>
                        <BlueprintForm
                            blueprint={selectedBlueprint}
                            onSubmit={handleUpdateBlueprint}
                            onCancel={() => {
                                setViewMode('list');
                                setSelectedBlueprint(null);
                            }}
                        />
                    </CardContent>
                </Card>
            </div>
        );
    }

    // View mode (read-only details)
    if (viewMode === 'view' && selectedBlueprint) {
        return (
            <div>
                <PageHeader
                    title={selectedBlueprint.name}
                    action={
                        <div className="flex flex-wrap gap-2 sm:gap-3">
                            <Button variant="secondary" onClick={() => setViewMode('list')}>
                                Back
                            </Button>
                            <Button onClick={() => handleEdit(selectedBlueprint)}>
                                Edit
                            </Button>
                            {onUseBlueprint && (
                                <Button onClick={() => onUseBlueprint(selectedBlueprint)}>
                                    Use Blueprint
                                </Button>
                            )}
                        </div>
                    }
                />

                <Card className="mb-4">
                    <CardHeader>
                        <h3 className="font-semibold">Blueprint Details</h3>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                            <div>
                                <span className="text-sm text-gray-500">Name</span>
                                <p className="text-gray-900">{selectedBlueprint.name}</p>
                            </div>
                            <div>
                                <span className="text-sm text-gray-500">Fields</span>
                                <p className="text-gray-900">{selectedBlueprint.fields.length}</p>
                            </div>
                            <div>
                                <span className="text-sm text-gray-500">Contracts</span>
                                <p className="text-gray-900">{getContractCount(selectedBlueprint.id)}</p>
                            </div>
                            <div>
                                <span className="text-sm text-gray-500">Created</span>
                                <p className="text-gray-900">
                                    {format(new Date(selectedBlueprint.createdAt), 'MMM d, yyyy')}
                                </p>
                            </div>
                        </div>
                        {selectedBlueprint.description && (
                            <div className="mt-4">
                                <span className="text-sm text-gray-500">Description</span>
                                <p className="text-gray-900 mt-1">{selectedBlueprint.description}</p>
                            </div>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <h3 className="font-semibold">Fields ({selectedBlueprint.fields.length})</h3>
                    </CardHeader>
                    <CardContent>
                        {selectedBlueprint.fields.length === 0 ? (
                            <p className="text-gray-500 text-center py-4">No fields defined</p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b">
                                            <th className="text-left py-2 px-3 text-sm font-medium text-gray-500">Name</th>
                                            <th className="text-left py-2 px-3 text-sm font-medium text-gray-500">Type</th>
                                            <th className="text-left py-2 px-3 text-sm font-medium text-gray-500">Required</th>
                                            <th className="text-left py-2 px-3 text-sm font-medium text-gray-500">Position</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {selectedBlueprint.fields.map((field: BlueprintField) => (
                                            <tr key={field.id} className="border-b last:border-0">
                                                <td className="py-2 px-3 text-gray-900">{field.name}</td>
                                                <td className="py-2 px-3">
                                                    <Badge variant={getFieldTypeBadgeVariant(field.type)} size="sm">
                                                        {getFieldTypeLabel(field.type)}
                                                    </Badge>
                                                </td>
                                                <td className="py-2 px-3">
                                                    {field.required ? (
                                                        <span className="text-green-600">Yes</span>
                                                    ) : (
                                                        <span className="text-gray-400">No</span>
                                                    )}
                                                </td>
                                                <td className="py-2 px-3 text-gray-500 text-sm">
                                                    x: {field.position?.x ?? 0}, y: {field.position?.y ?? 0}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        );
    }

    return null;
}
