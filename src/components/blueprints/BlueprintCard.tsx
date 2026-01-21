/**
 * Blueprint Card Component
 * Displays a blueprint summary with actions
 */

import { format } from 'date-fns';
import type { Blueprint, BlueprintField } from '../../domain/types';
import { Card, CardContent, CardHeader, Badge, Button } from '../ui';

interface BlueprintCardProps {
    blueprint: Blueprint;
    contractCount?: number;
    onView?: () => void;
    onEdit?: () => void;
    onUse?: () => void;
    onDelete?: () => void;
}

export function BlueprintCard({
    blueprint,
    contractCount = 0,
    onView,
    onEdit,
    onUse,
    onDelete,
}: BlueprintCardProps) {
    return (
        <Card className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900">{blueprint.name}</h3>
                        <p className="text-sm text-gray-500 mt-1">
                            {blueprint.fields.length} field{blueprint.fields.length !== 1 ? 's' : ''} • {contractCount} contract{contractCount !== 1 ? 's' : ''}
                        </p>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                {blueprint.description && (
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                        {blueprint.description}
                    </p>
                )}

                {/* Field preview with type badges */}
                {blueprint.fields.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-3">
                        {blueprint.fields.slice(0, 4).map((field: BlueprintField, index: number) => (
                            <Badge key={field.id || `field-${index}`} variant={getFieldTypeBadgeVariant(field.type)} size="sm">
                                {field.name}
                            </Badge>
                        ))}
                        {blueprint.fields.length > 4 && (
                            <Badge key="more-fields" variant="default" size="sm">
                                +{blueprint.fields.length - 4} more
                            </Badge>
                        )}
                    </div>
                )}

                <div className="text-xs text-gray-400 mb-3">
                    Created {format(new Date(blueprint.createdAt), 'MMM d, yyyy')}
                </div>

                <div className="flex flex-wrap gap-2">
                    {onView && (
                        <Button variant="secondary" size="sm" onClick={onView}>
                            View
                        </Button>
                    )}
                    {onEdit && (
                        <Button variant="secondary" size="sm" onClick={onEdit}>
                            Edit
                        </Button>
                    )}
                    {onUse && (
                        <Button size="sm" onClick={onUse}>
                            Use
                        </Button>
                    )}
                    {onDelete && (
                        <Button variant="danger" size="sm" onClick={onDelete}>
                            Delete
                        </Button>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}

// Helper to get badge variant based on field type
function getFieldTypeBadgeVariant(type: BlueprintField['type']): 'primary' | 'success' | 'warning' | 'danger' {
    const variants: Record<BlueprintField['type'], 'primary' | 'success' | 'warning' | 'danger'> = {
        text: 'primary',
        date: 'success',
        signature: 'warning',
        checkbox: 'danger',
    };
    return variants[type];
}
