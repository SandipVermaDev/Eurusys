/**
 * Blueprint Form Component
 * Form for creating/editing blueprints with field positioning
 */

import { useState, useRef, useCallback } from 'react';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import type { Blueprint, BlueprintField, FieldType, FieldPosition } from '../../domain/types';
import { Button, Input, TextArea, Select, Checkbox, Card, CardContent, CardHeader } from '../ui';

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
        setValue,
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

    // Drag state for preview
    const previewRef = useRef<HTMLDivElement>(null);
    const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

    // Calculate dynamic height based on max Y position
    const maxY = watchFields?.reduce((max, field) => {
        const fieldY = (field?.positionY ?? 0) + 100; // Add height buffer for field
        return Math.max(max, fieldY);
    }, 300) ?? 300;

    const handleDragStart = useCallback((index: number, e: React.MouseEvent) => {
        if (!previewRef.current) return;
        const rect = previewRef.current.getBoundingClientRect();
        const fieldX = watchFields?.[index]?.positionX ?? 0;
        const fieldY = watchFields?.[index]?.positionY ?? 0;

        setDragOffset({
            x: e.clientX - rect.left - fieldX,
            y: e.clientY - rect.top - fieldY,
        });
        setDraggingIndex(index);
    }, [watchFields]);

    const handleDragMove = useCallback((e: React.MouseEvent) => {
        if (draggingIndex === null || !previewRef.current) return;

        const rect = previewRef.current.getBoundingClientRect();
        const newX = Math.max(0, Math.round(e.clientX - rect.left - dragOffset.x));
        const newY = Math.max(0, Math.round(e.clientY - rect.top - dragOffset.y));

        setValue(`fields.${draggingIndex}.positionX`, newX);
        setValue(`fields.${draggingIndex}.positionY`, newY);
    }, [draggingIndex, dragOffset, setValue]);

    const handleDragEnd = useCallback(() => {
        setDraggingIndex(null);
    }, []);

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
                    placeholder="e.g., Employment Agreement"
                    error={errors.name?.message}
                    required
                />

                <TextArea
                    {...register('description')}
                    label="Description"
                    placeholder="e.g., Standard contract template for new employees"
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
                                    <div
                                        role="button"
                                        tabIndex={0}
                                        onClick={() => setExpandedField(isExpanded ? null : index)}
                                        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setExpandedField(isExpanded ? null : index); }}
                                        className="w-full px-3 sm:px-4 py-3 flex items-center justify-between bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer"
                                    >
                                        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                                            <span className="text-gray-400 text-sm flex-shrink-0">#{index + 1}</span>
                                            <span className="font-medium text-gray-900 truncate">{fieldName || 'Untitled Field'}</span>
                                            <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded flex-shrink-0 hidden sm:inline">
                                                {currentType || 'text'}
                                            </span>
                                            {watchFields?.[index]?.required && (
                                                <span className="text-xs text-red-600 flex-shrink-0 hidden sm:inline">Required</span>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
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
                                    </div>

                                    {/* Field details - collapsible */}
                                    {isExpanded && (
                                        <CardContent className="space-y-4 border-t">
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                <Input
                                                    {...register(`fields.${index}.name`, {
                                                        required: 'Field name is required',
                                                    })}
                                                    label="Field Name"
                                                    placeholder="e.g., Employee Name"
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
                                                    placeholder="e.g., Enter full name"
                                                />
                                            )}

                                            <Input
                                                {...register(`fields.${index}.description`)}
                                                label="Description"
                                                placeholder="e.g., Help text for this field"
                                            />
                                        </CardContent>
                                    )}
                                </Card>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Preview section */}
            {fields.length > 0 && (
                <div className="space-y-4">
                    <h3 className="text-lg font-medium text-gray-900">Preview</h3>
                    <Card>
                        <CardHeader>
                            <p className="text-sm text-gray-500">
                                Drag fields to reposition them. Fields with same Y position will share the row width.
                            </p>
                        </CardHeader>
                        <CardContent>
                            <div
                                ref={previewRef}
                                className="relative bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg p-4 overflow-hidden"
                                style={{ minHeight: `${Math.max(300, maxY + 20)}px` }}
                                onMouseMove={handleDragMove}
                                onMouseUp={handleDragEnd}
                                onMouseLeave={handleDragEnd}
                            >
                                {/* Group fields by Y position and calculate widths */}
                                {(() => {
                                    const fieldsWithIndex = [...watchFields].map((field, index) => ({
                                        ...field,
                                        originalIndex: index
                                    }));

                                    // Group fields by Y position (within 10px tolerance = same row)
                                    const rowTolerance = 10;
                                    const rows: Map<number, typeof fieldsWithIndex> = new Map();

                                    fieldsWithIndex.forEach(field => {
                                        const posY = field.positionY ?? 0;
                                        // Find existing row within tolerance
                                        let foundRow = false;
                                        for (const [rowY] of rows) {
                                            if (Math.abs(rowY - posY) <= rowTolerance) {
                                                rows.get(rowY)!.push(field);
                                                foundRow = true;
                                                break;
                                            }
                                        }
                                        if (!foundRow) {
                                            rows.set(posY, [field]);
                                        }
                                    });

                                    // Sort each row by X position and calculate widths
                                    return Array.from(rows.entries())
                                        .sort(([a], [b]) => a - b)
                                        .flatMap(([_rowY, rowFields]) => {
                                            const sortedRowFields = rowFields.sort((a, b) =>
                                                (a.positionX ?? 0) - (b.positionX ?? 0)
                                            );
                                            const fieldsInRow = sortedRowFields.length;
                                            const containerWidth = previewRef.current?.clientWidth ?? 600;
                                            const padding = 32; // p-4 = 16px * 2
                                            const gap = 8;
                                            const availableWidth = containerWidth - padding - (gap * (fieldsInRow - 1));
                                            const fieldWidth = Math.floor(availableWidth / fieldsInRow);

                                            return sortedRowFields.map((field, indexInRow) => {
                                                const fieldType = field.type || 'text';
                                                const fieldName = field.name || `Field ${field.originalIndex + 1}`;
                                                const posX = field.positionX ?? 0;
                                                const posY = field.positionY ?? 0;
                                                const isDragging = draggingIndex === field.originalIndex;

                                                // Calculate X position based on row sharing
                                                const calculatedX = fieldsInRow > 1
                                                    ? indexInRow * (fieldWidth + gap)
                                                    : posX;
                                                const calculatedWidth = fieldsInRow > 1
                                                    ? fieldWidth
                                                    : undefined;

                                                return (
                                                    <div
                                                        key={field.originalIndex}
                                                        className={`absolute select-none ${isDragging ? 'z-50' : 'z-10'}`}
                                                        style={{
                                                            left: fieldsInRow > 1 ? `${calculatedX}px` : `${posX}px`,
                                                            top: `${posY}px`,
                                                            width: calculatedWidth ? `${calculatedWidth}px` : undefined,
                                                            maxWidth: calculatedWidth ? undefined : `calc(100% - ${posX}px - 16px)`,
                                                            transition: isDragging ? 'none' : 'all 0.2s',
                                                        }}
                                                    >
                                                        <div
                                                            className={`bg-white border rounded-md shadow-sm p-2 cursor-move ${calculatedWidth ? 'w-full' : 'min-w-[200px]'
                                                                } ${isDragging
                                                                    ? 'border-blue-500 ring-2 ring-blue-200 shadow-lg'
                                                                    : 'border-gray-200 hover:border-blue-300 hover:shadow-md'
                                                                }`}
                                                            onMouseDown={(e) => handleDragStart(field.originalIndex, e)}
                                                        >
                                                            <div className="flex items-center justify-between mb-1">
                                                                <label className="block text-sm font-medium text-gray-700 truncate">
                                                                    {fieldName}
                                                                    {field.required && <span className="text-red-500 ml-1">*</span>}
                                                                </label>
                                                                <span className="text-xs text-gray-400 ml-1 shrink-0">
                                                                    ({posX}, {posY})
                                                                    {fieldsInRow > 1 && <span className="ml-1 text-blue-400">• row</span>}
                                                                </span>
                                                            </div>
                                                            {fieldType === 'text' && (
                                                                <div className="h-9 bg-gray-100 border border-gray-300 rounded-md flex items-center px-3 text-gray-400 text-sm truncate">
                                                                    {field.placeholder || 'Text input'}
                                                                </div>
                                                            )}
                                                            {fieldType === 'date' && (
                                                                <div className="h-9 bg-gray-100 border border-gray-300 rounded-md flex items-center px-3 text-gray-400 text-sm">
                                                                    📅 Date picker
                                                                </div>
                                                            )}
                                                            {fieldType === 'signature' && (
                                                                <div className="h-16 bg-gray-100 border border-gray-300 rounded-md flex items-center justify-center text-gray-400 text-sm">
                                                                    ✍️ Signature field
                                                                </div>
                                                            )}
                                                            {fieldType === 'checkbox' && (
                                                                <div className="flex items-center gap-2">
                                                                    <div className="w-4 h-4 border border-gray-300 rounded bg-gray-100 shrink-0"></div>
                                                                    <span className="text-sm text-gray-500 truncate">{fieldName}</span>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                );
                                            });
                                        });
                                })()}
                                {/* Position guide */}
                                <div className="absolute bottom-2 right-2 text-xs text-gray-400 pointer-events-none">
                                    💡 Same Y = shared row width
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}

            {/* Form actions */}
            <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-4 border-t">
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
