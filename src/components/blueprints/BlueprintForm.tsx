/**
 * Blueprint Form Component
 * Form for creating/editing blueprints with field positioning
 */

import { useState } from 'react';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import type { Blueprint, BlueprintField, FieldType, FieldPosition } from '../../domain/types';
import { Button, Input, TextArea, Select, Checkbox, Card, CardContent } from '../ui';

interface BlueprintFormProps {
    blueprint?: Blueprint;
    onSubmit: (data: BlueprintFormData) => void;
    onCancel?: () => void;
    isSubmitting?: boolean;
}

export interface BlueprintFormData {
    name: string;
    description: string;
    fields: Omit<BlueprintField, 'id'>[];
}

const fieldTypeOptions = [
    { value: 'text', label: 'Text' },
    { value: 'date', label: 'Date' },
    { value: 'signature', label: 'Signature' },
    { value: 'checkbox', label: 'Checkbox' },
];

interface FormField {
    id?: string;
    name: string;
    type: FieldType;
    required: boolean;
    placeholder: string;
    description: string;
    positionX: number;
    positionY: number;
}

interface FormValues {
    name: string;
    description: string;
    fields: FormField[];
}

export function BlueprintForm({
    blueprint,
    onSubmit,
    onCancel,
    isSubmitting,
}: BlueprintFormProps) {
    const [expandedField, setExpandedField] = useState<number | null>(null);

    const defaultFields: FormField[] = blueprint?.fields.map((f, index) => ({
        id: f.id,
        name: f.name,
        type: f.type,
        required: f.required,
        placeholder: f.placeholder || '',
        description: f.description || '',
        positionX: f.position?.x ?? 0,
        positionY: f.position?.y ?? index * 80,
    })) || [];

    const {
        control,
        register,
        handleSubmit,
        watch,
        formState: { errors },
    } = useForm<FormValues>({
        defaultValues: {
            name: blueprint?.name || '',
            description: blueprint?.description || '',
            fields: defaultFields,
        },
    });

    const { fields, append, remove, move } = useFieldArray({
        control,
        name: 'fields',
    });

    const watchFields = watch('fields');

    const processSubmit = (data: FormValues) => {
        const processedFields: Omit<BlueprintField, 'id'>[] = data.fields.map((f) => ({
            name: f.name,
            type: f.type,
            required: f.required,
            position: {
                x: f.positionX,
                y: f.positionY,
            } as FieldPosition,
            placeholder: f.placeholder || undefined,
            description: f.description || undefined,
        }));

        onSubmit({
            name: data.name,
            description: data.description,
            fields: processedFields,
        });
    };

    const addField = () => {
        const newY = fields.length * 80;
        append({
            name: '',
            type: 'text',
            required: false,
            placeholder: '',
            description: '',
            positionX: 0,
            positionY: newY,
        });
        setExpandedField(fields.length);
    };

    const moveField = (index: number, direction: 'up' | 'down') => {
        const newIndex = direction === 'up' ? index - 1 : index + 1;
        if (newIndex >= 0 && newIndex < fields.length) {
            move(index, newIndex);
        }
    };

    return (
        <form onSubmit={handleSubmit(processSubmit)} className="space-y-6">
            {/* Blueprint details */}
            <div className="space-y-4">
                <Input
                    {...register('name', { required: 'Blueprint name is required' })}
                    label="Blueprint Name"
                    placeholder="Enter blueprint name"
                    error={errors.name?.message}
                    required
                />

                <TextArea
                    {...register('description')}
                    label="Description"
                    placeholder="Describe this blueprint"
                    rows={3}
                />
            </div>

            {/* Fields section */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h3 className="text-lg font-medium text-gray-900">Fields</h3>
                    <Button type="button" variant="secondary" size="sm" onClick={addField}>
                        + Add Field
                    </Button>
                </div>

                {fields.length === 0 ? (
                    <div className="text-center py-8 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                        <p className="text-gray-500">No fields defined yet</p>
                        <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            onClick={addField}
                            className="mt-2"
                        >
                            Add your first field
                        </Button>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {fields.map((field, index) => {
                            const isExpanded = expandedField === index;
                            const currentType = watchFields?.[index]?.type;
                            const fieldName = watchFields?.[index]?.name || `Field ${index + 1}`;

                            return (
                                <Card key={field.id} className="overflow-hidden">
                                    {/* Field header - always visible */}
                                    <button
                                        type="button"
                                        onClick={() => setExpandedField(isExpanded ? null : index)}
                                        className="w-full px-4 py-3 flex items-center justify-between bg-gray-50 hover:bg-gray-100 transition-colors"
                                    >
                                        <div className="flex items-center gap-3">
                                            <span className="text-gray-400 text-sm">#{index + 1}</span>
                                            <span className="font-medium text-gray-900">{fieldName || 'Untitled Field'}</span>
                                            <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded">
                                                {currentType || 'text'}
                                            </span>
                                            {watchFields?.[index]?.required && (
                                                <span className="text-xs text-red-600">Required</span>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {/* Move buttons */}
                                            <button
                                                type="button"
                                                onClick={(e) => { e.stopPropagation(); moveField(index, 'up'); }}
                                                disabled={index === 0}
                                                className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-30"
                                            >
                                                ↑
                                            </button>
                                            <button
                                                type="button"
                                                onClick={(e) => { e.stopPropagation(); moveField(index, 'down'); }}
                                                disabled={index === fields.length - 1}
                                                className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-30"
                                            >
                                                ↓
                                            </button>
                                            {/* Delete button */}
                                            <button
                                                type="button"
                                                onClick={(e) => { e.stopPropagation(); remove(index); }}
                                                className="p-1 text-red-400 hover:text-red-600"
                                            >
                                                ×
                                            </button>
                                            {/* Expand indicator */}
                                            <span className="text-gray-400 ml-2">
                                                {isExpanded ? '▼' : '▶'}
                                            </span>
                                        </div>
                                    </button>

                                    {/* Field details - collapsible */}
                                    {isExpanded && (
                                        <CardContent className="space-y-4 border-t">
                                            <div className="grid grid-cols-2 gap-4">
                                                <Input
                                                    {...register(`fields.${index}.name`, {
                                                        required: 'Field name is required',
                                                    })}
                                                    label="Field Name"
                                                    placeholder="Enter field name"
                                                    error={errors.fields?.[index]?.name?.message}
                                                    required
                                                />

                                                <Controller
                                                    name={`fields.${index}.type`}
                                                    control={control}
                                                    render={({ field }) => (
                                                        <Select
                                                            {...field}
                                                            label="Field Type"
                                                            options={fieldTypeOptions}
                                                        />
                                                    )}
                                                />
                                            </div>

                                            <Controller
                                                name={`fields.${index}.required`}
                                                control={control}
                                                render={({ field }) => (
                                                    <Checkbox
                                                        name={field.name}
                                                        ref={field.ref}
                                                        onBlur={field.onBlur}
                                                        label="Required field"
                                                        checked={field.value}
                                                        onChange={(e) => field.onChange(e.target.checked)}
                                                    />
                                                )}
                                            />

                                            {/* Position inputs */}
                                            <div className="grid grid-cols-2 gap-4">
                                                <Input
                                                    {...register(`fields.${index}.positionX`, { valueAsNumber: true })}
                                                    label="Position X"
                                                    type="number"
                                                    placeholder="0"
                                                />
                                                <Input
                                                    {...register(`fields.${index}.positionY`, { valueAsNumber: true })}
                                                    label="Position Y"
                                                    type="number"
                                                    placeholder="0"
                                                />
                                            </div>

                                            {currentType !== 'signature' && currentType !== 'checkbox' && (
                                                <Input
                                                    {...register(`fields.${index}.placeholder`)}
                                                    label="Placeholder"
                                                    placeholder="Enter placeholder text"
                                                />
                                            )}

                                            <Input
                                                {...register(`fields.${index}.description`)}
                                                label="Description"
                                                placeholder="Help text for this field"
                                            />
                                        </CardContent>
                                    )}
                                </Card>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Form actions */}
            <div className="flex justify-end gap-3 pt-4 border-t">
                {onCancel && (
                    <Button type="button" variant="secondary" onClick={onCancel}>
                        Cancel
                    </Button>
                )}
                <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? 'Saving...' : blueprint ? 'Update Blueprint' : 'Create Blueprint'}
                </Button>
            </div>
        </form>
    );
}
