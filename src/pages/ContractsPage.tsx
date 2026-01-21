/**
 * Contracts Page
 * Main page for managing contracts with table view and filtering
 */

import { useState, useEffect, type ChangeEvent } from 'react';
import { format } from 'date-fns';
import type { Contract, Blueprint, ContractFieldValue, BlueprintField, StatusGroup } from '../domain';
import { isEditable } from '../domain';
import { useBlueprintStore, useContractStore } from '../stores';
import {
    ContractTable,
    ContractForm,
    StatusBadge,
    StatusTimeline,
    PageHeader,
    Button,
    Modal,
    Card,
    CardHeader,
    CardContent,
    Select,
    Input,
} from '../components';

type ViewMode = 'list' | 'create' | 'edit' | 'view';

interface ContractsPageProps {
    initialBlueprint?: Blueprint;
    onBlueprintUsed?: () => void;
}

export function ContractsPage({ initialBlueprint, onBlueprintUsed }: ContractsPageProps) {
    const [viewMode, setViewMode] = useState<ViewMode>(initialBlueprint ? 'create' : 'list');
    const [selectedContract, setSelectedContract] = useState<Contract | null>(null);
    const [selectedBlueprint, setSelectedBlueprint] = useState<Blueprint | null>(initialBlueprint || null);
    const [contractName, setContractName] = useState('');
    const [statusFilter, setStatusFilter] = useState<StatusGroup>('All');
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [isActionModalOpen, setIsActionModalOpen] = useState(false);
    const [pendingAction, setPendingAction] = useState<'approve' | 'send' | 'sign' | 'lock' | 'revoke' | null>(null);

    const { blueprints } = useBlueprintStore();
    const {
        contracts,
        createContract,
        updateContract,
        deleteContract,
        approve,
        send,
        sign,
        lock,
        revoke,
        error,
        clearError,
    } = useContractStore();

    // Clear initial blueprint after using it
    useEffect(() => {
        if (initialBlueprint && onBlueprintUsed) {
            onBlueprintUsed();
        }
    }, [initialBlueprint, onBlueprintUsed]);

    const getBlueprintForContract = (contract: Contract) => {
        return blueprints.find((b: Blueprint) => b.id === contract.blueprintId);
    };

    const handleSelectBlueprint = (blueprintId: string) => {
        const blueprint = blueprints.find((b: Blueprint) => b.id === blueprintId);
        setSelectedBlueprint(blueprint || null);
    };

    const handleCreateContract = (fieldValues: ContractFieldValue[]) => {
        if (!selectedBlueprint || !contractName.trim()) return;

        createContract({
            name: contractName,
            blueprint: selectedBlueprint,
            initialValues: fieldValues,
        });

        setViewMode('list');
        setSelectedBlueprint(null);
        setContractName('');
    };

    const handleUpdateContract = (fieldValues: ContractFieldValue[]) => {
        if (!selectedContract) return;

        updateContract(selectedContract.id, fieldValues);
        setViewMode('list');
        setSelectedContract(null);
    };

    const handleDeleteContract = () => {
        if (selectedContract) {
            deleteContract(selectedContract.id);
            setIsDeleteModalOpen(false);
            setSelectedContract(null);
        }
    };

    const handleLifecycleAction = () => {
        if (!selectedContract || !pendingAction) return;

        let updatedContract: Contract | null = null;

        switch (pendingAction) {
            case 'approve':
                updatedContract = approve(selectedContract.id);
                break;
            case 'send':
                updatedContract = send(selectedContract.id);
                break;
            case 'sign':
                updatedContract = sign(selectedContract.id);
                break;
            case 'lock':
                updatedContract = lock(selectedContract.id);
                break;
            case 'revoke':
                updatedContract = revoke(selectedContract.id);
                break;
        }

        setIsActionModalOpen(false);
        setPendingAction(null);

        // Update selected contract with new state to stay in view mode
        if (updatedContract) {
            setSelectedContract(updatedContract);
        }
    };

    const handleEdit = (contract: Contract) => {
        setSelectedContract(contract);
        setViewMode('edit');
    };

    const handleView = (contract: Contract) => {
        setSelectedContract(contract);
        setViewMode('view');
    };

    const handleDelete = (contract: Contract) => {
        setSelectedContract(contract);
        setIsDeleteModalOpen(true);
    };

    const openActionModal = (contract: Contract, action: typeof pendingAction) => {
        setSelectedContract(contract);
        setPendingAction(action);
        setIsActionModalOpen(true);
    };

    const getActionModalContent = () => {
        if (!pendingAction || !selectedContract) return { title: '', message: '', buttonVariant: 'primary' as const, buttonText: '' };

        const actionConfig = {
            approve: {
                title: 'Approve Contract',
                message: `Are you sure you want to approve "${selectedContract.name}"? This will move it to the next stage.`,
                buttonVariant: 'primary' as const,
                buttonText: 'Approve',
            },
            send: {
                title: 'Send Contract',
                message: `Are you sure you want to send "${selectedContract.name}"? This will notify the recipient.`,
                buttonVariant: 'primary' as const,
                buttonText: 'Send',
            },
            sign: {
                title: 'Sign Contract',
                message: `Are you sure you want to sign "${selectedContract.name}"? This indicates the contract has been signed.`,
                buttonVariant: 'primary' as const,
                buttonText: 'Sign',
            },
            lock: {
                title: 'Lock Contract',
                message: `Are you sure you want to lock "${selectedContract.name}"? This is final and cannot be undone.`,
                buttonVariant: 'success' as const,
                buttonText: 'Lock',
            },
            revoke: {
                title: 'Revoke Contract',
                message: `Are you sure you want to revoke "${selectedContract.name}"? This action cannot be undone.`,
                buttonVariant: 'danger' as const,
                buttonText: 'Revoke',
            },
        };

        return actionConfig[pendingAction];
    };

    // Error toast
    useEffect(() => {
        if (error) {
            console.error('Contract error:', error);
            const timer = setTimeout(clearError, 5000);
            return () => clearTimeout(timer);
        }
    }, [error, clearError]);

    // List view with table
    if (viewMode === 'list') {
        return (
            <div>
                <PageHeader
                    title="Contracts"
                    action={
                        blueprints.length > 0 ? (
                            <Button onClick={() => setViewMode('create')}>
                                + Create Contract
                            </Button>
                        ) : null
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
                    <Card>
                        <CardContent className="text-center py-8">
                            <p className="text-gray-500">You need to create a blueprint first before creating contracts.</p>
                        </CardContent>
                    </Card>
                ) : (
                    <ContractTable
                        contracts={contracts}
                        blueprints={blueprints}
                        filter={statusFilter}
                        onFilterChange={setStatusFilter}
                        onView={handleView}
                        onEdit={handleEdit}
                        onApprove={(c) => openActionModal(c, 'approve')}
                        onSend={(c) => openActionModal(c, 'send')}
                        onSign={(c) => openActionModal(c, 'sign')}
                        onLock={(c) => openActionModal(c, 'lock')}
                        onRevoke={(c) => openActionModal(c, 'revoke')}
                        onDelete={handleDelete}
                    />
                )}

                {/* Delete confirmation modal */}
                <Modal
                    isOpen={isDeleteModalOpen}
                    onClose={() => setIsDeleteModalOpen(false)}
                    title="Delete Contract"
                >
                    <p className="text-gray-600 mb-4">
                        Are you sure you want to delete "{selectedContract?.name}"? This action cannot be undone.
                    </p>
                    <div className="flex justify-end gap-3">
                        <Button variant="secondary" onClick={() => setIsDeleteModalOpen(false)}>
                            Cancel
                        </Button>
                        <Button variant="danger" onClick={handleDeleteContract}>
                            Delete
                        </Button>
                    </div>
                </Modal>

                {/* Lifecycle action modal */}
                <Modal
                    isOpen={isActionModalOpen}
                    onClose={() => {
                        setIsActionModalOpen(false);
                        setPendingAction(null);
                    }}
                    title={getActionModalContent().title}
                >
                    <p className="text-gray-600 mb-4">{getActionModalContent().message}</p>
                    <div className="flex justify-end gap-3">
                        <Button
                            variant="secondary"
                            onClick={() => {
                                setIsActionModalOpen(false);
                                setPendingAction(null);
                            }}
                        >
                            Cancel
                        </Button>
                        <Button variant={getActionModalContent().buttonVariant} onClick={handleLifecycleAction}>
                            {getActionModalContent().buttonText}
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
                <PageHeader title="Create Contract" />

                {/* Blueprint selection */}
                <Card className="mb-4">
                    <CardHeader>
                        <h3 className="font-semibold">Contract Details</h3>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Input
                            label="Contract Name"
                            value={contractName}
                            onChange={(e: ChangeEvent<HTMLInputElement>) => setContractName(e.target.value)}
                            placeholder="e.g., John Doe - Employment 2026"
                            required
                        />
                        <Select
                            label="Blueprint"
                            value={selectedBlueprint?.id || ''}
                            onChange={(e: ChangeEvent<HTMLSelectElement>) => handleSelectBlueprint(e.target.value)}
                            options={blueprints.map((b: Blueprint) => ({ value: b.id, label: b.name }))}
                            placeholder="Select a blueprint"
                            required
                        />
                    </CardContent>
                </Card>

                {/* Contract form */}
                {selectedBlueprint && contractName.trim() && (
                    <Card>
                        <CardHeader>
                            <h3 className="font-semibold">Fill Contract Fields</h3>
                        </CardHeader>
                        <CardContent>
                            <ContractForm
                                blueprint={selectedBlueprint}
                                onSubmit={handleCreateContract}
                                onCancel={() => {
                                    setViewMode('list');
                                    setSelectedBlueprint(null);
                                    setContractName('');
                                }}
                            />
                        </CardContent>
                    </Card>
                )}

                {!selectedBlueprint && (
                    <Card>
                        <CardContent className="text-center py-8 text-gray-500">
                            Select a blueprint to see the contract fields
                        </CardContent>
                    </Card>
                )}
            </div>
        );
    }

    // Edit view
    if (viewMode === 'edit' && selectedContract) {
        const blueprint = getBlueprintForContract(selectedContract);

        if (!blueprint) {
            return (
                <div>
                    <PageHeader title="Edit Contract" />
                    <Card>
                        <CardContent className="text-center py-8 text-red-500">
                            Blueprint not found for this contract.
                        </CardContent>
                    </Card>
                </div>
            );
        }

        return (
            <div>
                <PageHeader
                    title={`Edit: ${selectedContract.name}`}
                    action={<StatusBadge status={selectedContract.status} />}
                />
                <Card>
                    <CardContent>
                        <ContractForm
                            blueprint={blueprint}
                            contract={selectedContract}
                            onSubmit={handleUpdateContract}
                            onCancel={() => {
                                setViewMode('list');
                                setSelectedContract(null);
                            }}
                        />
                    </CardContent>
                </Card>
            </div>
        );
    }

    // View mode (read-only details)
    if (viewMode === 'view' && selectedContract) {
        const blueprint = getBlueprintForContract(selectedContract);

        return (
            <div>
                <PageHeader
                    title={selectedContract.name}
                    action={
                        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                            <StatusBadge status={selectedContract.status} />
                            <Button variant="secondary" onClick={() => setViewMode('list')}>
                                Back
                            </Button>
                            {isEditable(selectedContract.status) && (
                                <Button onClick={() => handleEdit(selectedContract)}>
                                    Edit
                                </Button>
                            )}
                        </div>
                    }
                />

                {/* Status timeline */}
                <Card className="mb-4">
                    <CardHeader>
                        <h3 className="font-semibold">Contract Progress</h3>
                    </CardHeader>
                    <CardContent>
                        <StatusTimeline currentStatus={selectedContract.status} />
                    </CardContent>
                </Card>

                {/* Contract status card */}
                <Card className="mb-4">
                    <CardHeader>
                        <h3 className="font-semibold">Contract Details</h3>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                            <div>
                                <span className="text-sm text-gray-500">Status</span>
                                <div className="mt-1">
                                    <StatusBadge status={selectedContract.status} showDescription />
                                </div>
                            </div>
                            <div>
                                <span className="text-sm text-gray-500">Created</span>
                                <p className="text-gray-900">
                                    {format(new Date(selectedContract.createdAt), 'MMM d, yyyy')}
                                </p>
                            </div>
                            <div>
                                <span className="text-sm text-gray-500">Updated</span>
                                <p className="text-gray-900">
                                    {format(new Date(selectedContract.updatedAt), 'MMM d, yyyy')}
                                </p>
                            </div>
                            {selectedContract.approvedAt && (
                                <div>
                                    <span className="text-sm text-gray-500">Approved</span>
                                    <p className="text-gray-900">
                                        {format(new Date(selectedContract.approvedAt), 'MMM d, yyyy')}
                                    </p>
                                </div>
                            )}
                            {selectedContract.sentAt && (
                                <div>
                                    <span className="text-sm text-gray-500">Sent</span>
                                    <p className="text-gray-900">
                                        {format(new Date(selectedContract.sentAt), 'MMM d, yyyy')}
                                    </p>
                                </div>
                            )}
                            {selectedContract.signedAt && (
                                <div>
                                    <span className="text-sm text-gray-500">Signed</span>
                                    <p className="text-gray-900">
                                        {format(new Date(selectedContract.signedAt), 'MMM d, yyyy')}
                                    </p>
                                </div>
                            )}
                            {selectedContract.lockedAt && (
                                <div>
                                    <span className="text-sm text-gray-500">Locked</span>
                                    <p className="text-gray-900">
                                        {format(new Date(selectedContract.lockedAt), 'MMM d, yyyy')}
                                    </p>
                                </div>
                            )}
                            {selectedContract.revokedAt && (
                                <div>
                                    <span className="text-sm text-gray-500">Revoked</span>
                                    <p className="text-gray-900">
                                        {format(new Date(selectedContract.revokedAt), 'MMM d, yyyy')}
                                    </p>
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* Contract values */}
                <Card>
                    <CardHeader>
                        <h3 className="font-semibold">Contract Values</h3>
                        {blueprint && (
                            <p className="text-sm text-gray-500">Blueprint: {blueprint.name}</p>
                        )}
                    </CardHeader>
                    <CardContent>
                        {!blueprint ? (
                            <p className="text-red-500">Blueprint not found</p>
                        ) : (
                            (() => {
                                // Sort fields by position Y then X
                                const sortedFields = [...blueprint.fields]
                                    .filter((field: BlueprintField) => field.id)
                                    .sort((a: BlueprintField, b: BlueprintField) => {
                                        const aY = a.position?.y ?? 0;
                                        const bY = b.position?.y ?? 0;
                                        const aX = a.position?.x ?? 0;
                                        const bX = b.position?.x ?? 0;
                                        if (aY !== bY) return aY - bY;
                                        return aX - bX;
                                    });

                                // Group fields by Y position (within 10px tolerance = same row)
                                const rowTolerance = 10;
                                const rows: { y: number; fields: BlueprintField[] }[] = [];
                                sortedFields.forEach((field: BlueprintField) => {
                                    const posY = field.position?.y ?? 0;
                                    const existingRow = rows.find(row => Math.abs(row.y - posY) <= rowTolerance);
                                    if (existingRow) {
                                        existingRow.fields.push(field);
                                    } else {
                                        rows.push({ y: posY, fields: [field] });
                                    }
                                });

                                // Sort fields within each row by X position
                                rows.forEach(row => {
                                    row.fields.sort((a, b) => (a.position?.x ?? 0) - (b.position?.x ?? 0));
                                });

                                return (
                                    <div className="overflow-x-auto">
                                        <div className="min-w-[500px] space-y-4">
                                            {rows.map((row, rowIndex) => {
                                                const fieldsInRow = row.fields.length;

                                                if (fieldsInRow === 1) {
                                                    const field = row.fields[0];
                                                    const fieldValue = selectedContract.fieldValues.find(
                                                        (fv: ContractFieldValue) => fv.fieldId === field.id
                                                    );
                                                    const displayValue = fieldValue?.value;

                                                    return (
                                                        <div
                                                            key={field.id}
                                                            style={{
                                                                marginLeft: (field.position?.x ?? 0) > 0 ? `${field.position?.x}px` : undefined,
                                                            }}
                                                        >
                                                            <span className="text-sm text-gray-500">{field.name}</span>
                                                            <div className="mt-1">
                                                                {field.type === 'checkbox' ? (
                                                                    <span className="inline-block w-4 h-4 border border-black text-center text-xs leading-4">
                                                                        {displayValue ? '✓' : '✗'}
                                                                    </span>
                                                                ) : field.type === 'signature' && typeof displayValue === 'string' && displayValue ? (
                                                                    <img src={displayValue} alt="Signature" className="h-16 border rounded" />
                                                                ) : (
                                                                    <div className="text-gray-900 border-b border-black inline-block min-w-[100px]">
                                                                        {displayValue === null || displayValue === undefined || displayValue === ''
                                                                            ? <span className="text-gray-400 italic">Not set</span>
                                                                            : String(displayValue)
                                                                        }
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    );
                                                }

                                                // Multiple fields in row - display as grid with exact positions
                                                return (
                                                    <div
                                                        key={`row-${rowIndex}`}
                                                        className="grid gap-4"
                                                        style={{ gridTemplateColumns: `repeat(${fieldsInRow}, 1fr)` }}
                                                    >
                                                        {row.fields.map((field: BlueprintField) => {
                                                            const fieldValue = selectedContract.fieldValues.find(
                                                                (fv: ContractFieldValue) => fv.fieldId === field.id
                                                            );
                                                            const displayValue = fieldValue?.value;

                                                            return (
                                                                <div key={field.id}>
                                                                    <span className="text-sm text-gray-500">{field.name}</span>
                                                                    <div className="mt-1">
                                                                        {field.type === 'checkbox' ? (
                                                                            <span className="inline-block w-4 h-4 border border-black text-center text-xs leading-4">
                                                                                {displayValue ? '✓' : '✗'}
                                                                            </span>
                                                                        ) : field.type === 'signature' && typeof displayValue === 'string' && displayValue ? (
                                                                            <img src={displayValue} alt="Signature" className="h-16 border rounded" />
                                                                        ) : (
                                                                            <div className="text-gray-900 border-b border-black inline-block min-w-[100px]">
                                                                                {displayValue === null || displayValue === undefined || displayValue === ''
                                                                                    ? <span className="text-gray-400 italic">Not set</span>
                                                                                    : String(displayValue)
                                                                                }
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                );
                            })()
                        )}
                    </CardContent>
                </Card>

                {/* Lifecycle actions */}
                {selectedContract.status !== 'LOCKED' && selectedContract.status !== 'REVOKED' && (
                    <Card className="mt-4">
                        <CardHeader>
                            <h3 className="font-semibold">Actions</h3>
                        </CardHeader>
                        <CardContent>
                            <div className="flex gap-3">
                                {selectedContract.status === 'CREATED' && (
                                    <>
                                        <Button onClick={() => openActionModal(selectedContract, 'approve')}>
                                            Approve
                                        </Button>
                                        <Button variant="danger" onClick={() => openActionModal(selectedContract, 'revoke')}>
                                            Revoke
                                        </Button>
                                    </>
                                )}
                                {selectedContract.status === 'APPROVED' && (
                                    <>
                                        <Button onClick={() => openActionModal(selectedContract, 'send')}>
                                            Send
                                        </Button>
                                        <Button variant="danger" onClick={() => openActionModal(selectedContract, 'revoke')}>
                                            Revoke
                                        </Button>
                                    </>
                                )}
                                {selectedContract.status === 'SENT' && (
                                    <>
                                        <Button onClick={() => openActionModal(selectedContract, 'sign')}>
                                            Sign
                                        </Button>
                                        <Button variant="danger" onClick={() => openActionModal(selectedContract, 'revoke')}>
                                            Revoke
                                        </Button>
                                    </>
                                )}
                                {selectedContract.status === 'SIGNED' && (
                                    <Button variant="success" onClick={() => openActionModal(selectedContract, 'lock')}>
                                        Lock Contract
                                    </Button>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Action modal */}
                <Modal
                    isOpen={isActionModalOpen}
                    onClose={() => {
                        setIsActionModalOpen(false);
                        setPendingAction(null);
                    }}
                    title={getActionModalContent().title}
                >
                    <p className="text-gray-600 mb-4">{getActionModalContent().message}</p>
                    <div className="flex justify-end gap-3">
                        <Button
                            variant="secondary"
                            onClick={() => {
                                setIsActionModalOpen(false);
                                setPendingAction(null);
                            }}
                        >
                            Cancel
                        </Button>
                        <Button variant={getActionModalContent().buttonVariant} onClick={handleLifecycleAction}>
                            {getActionModalContent().buttonText}
                        </Button>
                    </div>
                </Modal>
            </div>
        );
    }

    return null;
}
