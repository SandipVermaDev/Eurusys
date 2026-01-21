/**
 * Blueprint List Component
 * Displays a grid of blueprint cards - reusable list component
 */

import type { Blueprint } from '../../domain/types';
import { BlueprintCard } from './BlueprintCard';
import { EmptyState, TemplateIcon } from '../ui';

interface BlueprintListProps {
    blueprints: Blueprint[];
    contractCounts?: Record<string, number>;
    onView?: (blueprint: Blueprint) => void;
    onEdit?: (blueprint: Blueprint) => void;
    onUse?: (blueprint: Blueprint) => void;
    onDelete?: (blueprint: Blueprint) => void;
}

export function BlueprintList({
    blueprints,
    contractCounts = {},
    onView,
    onEdit,
    onUse,
    onDelete,
}: BlueprintListProps) {
    if (blueprints.length === 0) {
        return (
            <EmptyState
                icon={<TemplateIcon />}
                title="No blueprints yet"
                description="Create your first blueprint to define the structure for your contracts."
            />
        );
    }

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {blueprints.map((blueprint: Blueprint) => (
                <BlueprintCard
                    key={blueprint.id}
                    blueprint={blueprint}
                    contractCount={contractCounts[blueprint.id] || 0}
                    onView={onView ? () => onView(blueprint) : undefined}
                    onEdit={onEdit ? () => onEdit(blueprint) : undefined}
                    onUse={onUse ? () => onUse(blueprint) : undefined}
                    onDelete={onDelete ? () => onDelete(blueprint) : undefined}
                />
            ))}
        </div>
    );
}
