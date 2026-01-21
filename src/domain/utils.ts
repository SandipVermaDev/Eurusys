/**
 * @fileoverview Field positioning and layout utilities
 */

/** Y-position tolerance for row grouping (px) */
export const ROW_TOLERANCE = 10;

/** Row of fields grouped by Y position */
export interface FieldRow<T extends { position?: { x: number; y: number } }> {
    y: number;
    fields: T[];
}

/** Groups fields by Y position and sorts by X within each row */
export function groupFieldsByRow<T extends { position?: { x: number; y: number } }>(
    fields: T[],
    tolerance: number = ROW_TOLERANCE
): FieldRow<T>[] {
    // Sort fields by Y then X position
    const sortedFields = [...fields].sort((a, b) => {
        const aY = a.position?.y ?? 0;
        const bY = b.position?.y ?? 0;
        const aX = a.position?.x ?? 0;
        const bX = b.position?.x ?? 0;

        if (aY !== bY) {
            return aY - bY;
        }
        return aX - bX;
    });

    // Group fields by Y position within tolerance
    const rows: FieldRow<T>[] = [];

    sortedFields.forEach(field => {
        const posY = field.position?.y ?? 0;
        // Find existing row within tolerance
        const existingRow = rows.find(row => Math.abs(row.y - posY) <= tolerance);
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

    return rows;
}

/** Groups fields with index tracking for drag operations */
export function groupFieldsWithIndex<T extends { positionX?: number; positionY?: number }>(
    fields: T[],
    tolerance: number = ROW_TOLERANCE
): Map<number, (T & { originalIndex: number })[]> {
    const fieldsWithIndex = fields.map((field, index) => ({
        ...field,
        originalIndex: index
    }));

    const rows: Map<number, (T & { originalIndex: number })[]> = new Map();

    fieldsWithIndex.forEach(field => {
        const posY = field.positionY ?? 0;
        // Find existing row within tolerance
        let foundRow = false;
        for (const [rowY] of rows) {
            if (Math.abs(rowY - posY) <= tolerance) {
                rows.get(rowY)!.push(field);
                foundRow = true;
                break;
            }
        }
        if (!foundRow) {
            rows.set(posY, [field]);
        }
    });

    // Sort each row by X position
    for (const [, rowFields] of rows) {
        rowFields.sort((a, b) => (a.positionX ?? 0) - (b.positionX ?? 0));
    }

    return rows;
}
