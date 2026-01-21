/**
 * Contract Form Component
 * Dynamic form for filling contract values based on blueprint
 */

import { useForm, Controller } from 'react-hook-form';
import type { Blueprint, Contract, ContractFieldValue, BlueprintField } from '../../domain/types';
import { Button, Input, Checkbox, SignatureField } from '../ui';

interface ContractFormProps {
    blueprint: Blueprint;
    contract?: Contract;
    onSubmit: (fieldValues: ContractFieldValue[]) => void;
    onCancel?: () => void;
    readOnly?: boolean;
}

type FormValues = Record<string, string | boolean | null>;

export function ContractForm({
    blueprint,
    contract,
    onSubmit,
    onCancel,
    readOnly = false,
}: ContractFormProps) {
    // Build default values from existing contract or empty (only for fields with IDs)
    const defaultValues: FormValues = {};
    blueprint.fields.forEach((field) => {
        if (!field.id) return; // Skip fields without IDs
        const existingValue = contract?.fieldValues.find((fv) => fv.fieldId === field.id);
        if (field.type === 'checkbox') {
            defaultValues[field.id] = existingValue?.value as boolean ?? false;
        } else {
            defaultValues[field.id] = existingValue?.value as string ?? '';
        }
    });

    const {
        control,
        handleSubmit,
        formState: { errors },
    } = useForm<FormValues>({
        defaultValues,
    });

    const processSubmit = (data: FormValues) => {
        const fieldValues: ContractFieldValue[] = blueprint.fields
            .filter((field) => field.id) // Only include fields with IDs
            .map((field) => ({
                fieldId: field.id,
                value: data[field.id] ?? null,
            }));
        onSubmit(fieldValues);
    };

    // Filter out fields without IDs and sort by position Y then X
    const sortedFields = [...blueprint.fields]
        .filter((field) => field.id) // Ensure field has an ID
        .sort((a, b) => {
            const aY = a.position?.y ?? 0;
            const bY = b.position?.y ?? 0;
            const aX = a.position?.x ?? 0;
            const bX = b.position?.x ?? 0;

            if (aY !== bY) {
                return aY - bY;
            }
            return aX - bX;
        });

    // Group fields by Y position (within 10px tolerance = same row)
    const rowTolerance = 10;
    const rows: { y: number; fields: BlueprintField[] }[] = [];

    sortedFields.forEach(field => {
        const posY = field.position?.y ?? 0;
        // Find existing row within tolerance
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

    const renderField = (field: BlueprintField) => {
        const isRequired = field.required;

        switch (field.type) {
            case 'text':
                return (
                    <Controller
                        key={field.id}
                        name={field.id}
                        control={control}
                        rules={{ required: isRequired ? `${field.name} is required` : false }}
                        render={({ field: formField }) => (
                            <Input
                                {...formField}
                                value={formField.value as string}
                                label={field.name}
                                placeholder={field.placeholder || 'Enter text'}
                                disabled={readOnly}
                                error={errors[field.id]?.message as string}
                                required={isRequired}
                            />
                        )}
                    />
                );

            case 'date':
                return (
                    <Controller
                        key={field.id}
                        name={field.id}
                        control={control}
                        rules={{ required: isRequired ? `${field.name} is required` : false }}
                        render={({ field: formField }) => (
                            <Input
                                {...formField}
                                type="date"
                                value={formField.value as string}
                                label={field.name}
                                disabled={readOnly}
                                error={errors[field.id]?.message as string}
                                required={isRequired}
                            />
                        )}
                    />
                );

            case 'checkbox':
                return (
                    <Controller
                        key={field.id}
                        name={field.id}
                        control={control}
                        render={({ field: formField }) => (
                            <div className="py-2">
                                <Checkbox
                                    name={formField.name}
                                    ref={formField.ref}
                                    onBlur={formField.onBlur}
                                    label={field.name}
                                    disabled={readOnly}
                                    checked={formField.value as boolean}
                                    onChange={(e) => formField.onChange(e.target.checked)}
                                />
                                {field.description && (
                                    <p className="ml-6 text-sm text-gray-500">{field.description}</p>
                                )}
                            </div>
                        )}
                    />
                );

            case 'signature':
                return (
                    <Controller
                        key={field.id}
                        name={field.id}
                        control={control}
                        rules={{ required: isRequired ? `${field.name} is required` : false }}
                        render={({ field: formField }) => (
                            <SignatureField
                                label={field.name}
                                value={formField.value as string}
                                onChange={(dataUrl) => formField.onChange(dataUrl)}
                                disabled={readOnly}
                                error={errors[field.id]?.message as string}
                                required={isRequired}
                            />
                        )}
                    />
                );

            default:
                return null;
        }
    };

    if (blueprint.fields.length === 0) {
        return (
            <div className="text-center py-8 text-gray-500">
                <p>This blueprint has no fields defined.</p>
                {onCancel && (
                    <Button variant="secondary" onClick={onCancel} className="mt-4">
                        Go Back
                    </Button>
                )}
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit(processSubmit)} className="space-y-6">
            {/* Positioned fields container - with horizontal scroll for smaller screens */}
            <div className="overflow-x-auto">
                <div className="min-w-[500px] space-y-4">
                    {rows.map((row, rowIndex) => {
                        const fieldsInRow = row.fields.length;

                        if (fieldsInRow === 1) {
                            // Single field in row - use original positioning
                            const field = row.fields[0];
                            if (!field.id) return null;

                            return (
                                <div
                                    key={`row-${rowIndex}`}
                                    style={{
                                        marginLeft: (field.position?.x ?? 0) > 0 ? `${field.position?.x}px` : undefined,
                                    }}
                                >
                                    {renderField(field)}
                                    {field.description && field.type !== 'checkbox' && (
                                        <p className="mt-1 text-sm text-gray-500">{field.description}</p>
                                    )}
                                </div>
                            );
                        }

                        // Multiple fields in row - display with exact positioning
                        return (
                            <div
                                key={`row-${rowIndex}`}
                                className="grid gap-4"
                                style={{
                                    gridTemplateColumns: `repeat(${fieldsInRow}, 1fr)`,
                                }}
                            >
                                {row.fields.map((field) => {
                                    if (!field.id) return null;

                                    return (
                                        <div key={field.id}>
                                            {renderField(field)}
                                            {field.description && field.type !== 'checkbox' && (
                                                <p className="mt-1 text-sm text-gray-500">{field.description}</p>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Form actions */}
            {!readOnly && (
                <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-4 border-t">
                    {onCancel && (
                        <Button type="button" variant="secondary" onClick={onCancel}>
                            Cancel
                        </Button>
                    )}
                    <Button type="submit">
                        {contract ? 'Update Contract' : 'Create Contract'}
                    </Button>
                </div>
            )}
        </form>
    );
}
