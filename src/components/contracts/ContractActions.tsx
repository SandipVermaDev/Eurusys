/**
 * Contract Actions Component
 * Renders available actions based on contract lifecycle status
 */

import type { Contract } from '../../domain/types';
import { getAvailableActions, isEditable } from '../../domain/types';
import { Button } from '../ui';

interface ContractActionsProps {
    contract: Contract;
    onEdit?: () => void;
    onApprove?: () => void;
    onSend?: () => void;
    onSign?: () => void;
    onLock?: () => void;
    onRevoke?: () => void;
    onView?: () => void;
    onDelete?: () => void;
    compact?: boolean;
}

export function ContractActions({
    contract,
    onEdit,
    onApprove,
    onSend,
    onSign,
    onLock,
    onRevoke,
    onView,
    onDelete,
    compact = false,
}: ContractActionsProps) {
    const availableActions = getAvailableActions(contract.status);
    const size = compact ? 'sm' : 'md';

    return (
        <div className={`flex flex-wrap justify-end ${compact ? 'gap-1' : 'gap-2'}`}>
            {/* Edit - only for CREATED status */}
            {availableActions.includes('edit') && onEdit && (
                <Button variant="secondary" size={size} onClick={onEdit}>
                    Edit
                </Button>
            )}

            {/* Approve - CREATED → APPROVED */}
            {availableActions.includes('approve') && onApprove && (
                <Button variant="primary" size={size} onClick={onApprove}>
                    Approve
                </Button>
            )}

            {/* Send - APPROVED → SENT */}
            {availableActions.includes('send') && onSend && (
                <Button variant="primary" size={size} onClick={onSend}>
                    Send
                </Button>
            )}

            {/* Sign - SENT → SIGNED */}
            {availableActions.includes('sign') && onSign && (
                <Button variant="primary" size={size} onClick={onSign}>
                    Sign
                </Button>
            )}

            {/* Lock - SIGNED → LOCKED */}
            {availableActions.includes('lock') && onLock && (
                <Button variant="success" size={size} onClick={onLock}>
                    Lock
                </Button>
            )}

            {/* Revoke - available from CREATED, APPROVED, SENT */}
            {availableActions.includes('revoke') && onRevoke && (
                <Button variant="danger" size={size} onClick={onRevoke}>
                    Revoke
                </Button>
            )}

            {/* Delete - only for CREATED contracts */}
            {isEditable(contract.status) && onDelete && (
                <Button variant="danger" size={size} onClick={onDelete}>
                    Delete
                </Button>
            )}

            {/* View - moved to last position */}
            {onView && (
                <Button variant="secondary" size={size} onClick={onView}>
                    View
                </Button>
            )}
        </div>
    );
}
