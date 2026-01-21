/**
 * Contract List Component
 * Displays a grid of contract cards
 */

import type { Contract, Blueprint } from '../../domain/types';
import { ContractCard } from './ContractCard';
import { EmptyState, DocumentIcon } from '../ui';

interface ContractListProps {
    contracts: Contract[];
    blueprints: Blueprint[];
    onView?: (contract: Contract) => void;
    onEdit?: (contract: Contract) => void;
    onApprove?: (contract: Contract) => void;
    onSend?: (contract: Contract) => void;
    onSign?: (contract: Contract) => void;
    onLock?: (contract: Contract) => void;
    onRevoke?: (contract: Contract) => void;
    onDelete?: (contract: Contract) => void;
}

export function ContractList({
    contracts,
    blueprints,
    onView,
    onEdit,
    onApprove,
    onSend,
    onSign,
    onLock,
    onRevoke,
    onDelete,
}: ContractListProps) {
    if (contracts.length === 0) {
        return (
            <EmptyState
                icon={<DocumentIcon />}
                title="No contracts yet"
                description="Create your first contract to get started."
            />
        );
    }

    const getBlueprintForContract = (blueprintId: string) => {
        return blueprints.find((b) => b.id === blueprintId);
    };

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {contracts.map((contract) => (
                <ContractCard
                    key={contract.id}
                    contract={contract}
                    blueprint={getBlueprintForContract(contract.blueprintId)}
                    onView={onView ? () => onView(contract) : undefined}
                    onEdit={onEdit ? () => onEdit(contract) : undefined}
                    onApprove={onApprove ? () => onApprove(contract) : undefined}
                    onSend={onSend ? () => onSend(contract) : undefined}
                    onSign={onSign ? () => onSign(contract) : undefined}
                    onLock={onLock ? () => onLock(contract) : undefined}
                    onRevoke={onRevoke ? () => onRevoke(contract) : undefined}
                    onDelete={onDelete ? () => onDelete(contract) : undefined}
                />
            ))}
        </div>
    );
}
