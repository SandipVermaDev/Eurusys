/**
 * Contract Card Component
 * Displays contract summary with status and actions
 */

import { format } from 'date-fns';
import type { Contract, Blueprint } from '../../domain/types';
import { StatusBadge, StatusTimeline } from './StatusBadge';
import { ContractActions } from './ContractActions';
import { Card, CardHeader, CardContent, CardFooter } from '../ui';

interface ContractCardProps {
    contract: Contract;
    blueprint?: Blueprint;
    onView?: () => void;
    onEdit?: () => void;
    onApprove?: () => void;
    onSend?: () => void;
    onSign?: () => void;
    onLock?: () => void;
    onRevoke?: () => void;
    onDelete?: () => void;
    showTimeline?: boolean;
}

export function ContractCard({
    contract,
    blueprint,
    onView,
    onEdit,
    onApprove,
    onSend,
    onSign,
    onLock,
    onRevoke,
    onDelete,
    showTimeline = false,
}: ContractCardProps) {
    return (
        <Card className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-start justify-between">
                <div>
                    <h3 className="font-semibold text-gray-900">{contract.name}</h3>
                    {blueprint && (
                        <p className="text-sm text-gray-500">Blueprint: {blueprint.name}</p>
                    )}
                </div>
                <StatusBadge status={contract.status} />
            </CardHeader>

            <CardContent>
                {showTimeline && (
                    <div className="mb-4">
                        <StatusTimeline currentStatus={contract.status} />
                    </div>
                )}

                <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                        <span className="text-gray-500">Created</span>
                        <p className="text-gray-900">
                            {format(new Date(contract.createdAt), 'MMM d, yyyy')}
                        </p>
                    </div>
                    <div>
                        <span className="text-gray-500">Updated</span>
                        <p className="text-gray-900">
                            {format(new Date(contract.updatedAt), 'MMM d, yyyy')}
                        </p>
                    </div>
                    {contract.approvedAt && (
                        <div>
                            <span className="text-gray-500">Approved</span>
                            <p className="text-gray-900">
                                {format(new Date(contract.approvedAt), 'MMM d, yyyy')}
                            </p>
                        </div>
                    )}
                    {contract.sentAt && (
                        <div>
                            <span className="text-gray-500">Sent</span>
                            <p className="text-gray-900">
                                {format(new Date(contract.sentAt), 'MMM d, yyyy')}
                            </p>
                        </div>
                    )}
                    {contract.signedAt && (
                        <div>
                            <span className="text-gray-500">Signed</span>
                            <p className="text-gray-900">
                                {format(new Date(contract.signedAt), 'MMM d, yyyy')}
                            </p>
                        </div>
                    )}
                    {contract.lockedAt && (
                        <div>
                            <span className="text-gray-500">Locked</span>
                            <p className="text-gray-900">
                                {format(new Date(contract.lockedAt), 'MMM d, yyyy')}
                            </p>
                        </div>
                    )}
                    {contract.revokedAt && (
                        <div>
                            <span className="text-gray-500">Revoked</span>
                            <p className="text-red-600">
                                {format(new Date(contract.revokedAt), 'MMM d, yyyy')}
                            </p>
                        </div>
                    )}
                </div>
            </CardContent>

            <CardFooter>
                <ContractActions
                    contract={contract}
                    onView={onView}
                    onEdit={onEdit}
                    onApprove={onApprove}
                    onSend={onSend}
                    onSign={onSign}
                    onLock={onLock}
                    onRevoke={onRevoke}
                    onDelete={onDelete}
                />
            </CardFooter>
        </Card>
    );
}
