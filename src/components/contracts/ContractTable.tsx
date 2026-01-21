/**
 * Contract Table Component
 * Table view for contracts with filtering
 */

import { format } from 'date-fns';
import type { Contract, Blueprint, StatusGroup } from '../../domain/types';
import { STATUS_GROUPS } from '../../domain/types';
import { StatusBadge } from './StatusBadge';
import { ContractActions } from './ContractActions';
import { EmptyState, DocumentIcon } from '../ui';

interface ContractTableProps {
    contracts: Contract[];
    blueprints: Blueprint[];
    filter: StatusGroup;
    onFilterChange: (filter: StatusGroup) => void;
    onView: (contract: Contract) => void;
    onEdit: (contract: Contract) => void;
    onApprove: (contract: Contract) => void;
    onSend: (contract: Contract) => void;
    onSign: (contract: Contract) => void;
    onLock: (contract: Contract) => void;
    onRevoke: (contract: Contract) => void;
    onDelete: (contract: Contract) => void;
}

export function ContractTable({
    contracts,
    blueprints,
    filter,
    onFilterChange,
    onView,
    onEdit,
    onApprove,
    onSend,
    onSign,
    onLock,
    onRevoke,
    onDelete,
}: ContractTableProps) {
    // Filter contracts based on selected group
    const filteredContracts = contracts.filter((contract) =>
        STATUS_GROUPS[filter].includes(contract.status)
    );

    // Get blueprint name helper
    const getBlueprintName = (blueprintId: string) => {
        const blueprint = blueprints.find((b) => b.id === blueprintId);
        return blueprint?.name || 'Unknown Blueprint';
    };

    // Count contracts per filter group
    const counts = {
        All: contracts.length,
        Active: contracts.filter((c) => STATUS_GROUPS.Active.includes(c.status)).length,
        Pending: contracts.filter((c) => STATUS_GROUPS.Pending.includes(c.status)).length,
        Signed: contracts.filter((c) => STATUS_GROUPS.Signed.includes(c.status)).length,
    };

    const filterTabs: { key: StatusGroup; label: string }[] = [
        { key: 'All', label: 'All' },
        { key: 'Active', label: 'Active' },
        { key: 'Pending', label: 'Pending' },
        { key: 'Signed', label: 'Signed' },
    ];

    return (
        <div className="space-y-4">
            {/* Filter tabs - scrollable on mobile */}
            <div className="flex gap-1 border-b border-gray-200 overflow-x-auto pb-px -mb-px">
                {filterTabs.map((tab) => (
                    <button
                        key={tab.key}
                        onClick={() => onFilterChange(tab.key)}
                        className={`
                            px-3 sm:px-4 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap
                            ${filter === tab.key
                                ? 'border-blue-500 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }
                        `}
                    >
                        {tab.label}
                        <span className={`
                            ml-1.5 sm:ml-2 px-1.5 sm:px-2 py-0.5 text-xs rounded-full
                            ${filter === tab.key ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-500'}
                        `}>
                            {counts[tab.key]}
                        </span>
                    </button>
                ))}
            </div>

            {/* Table */}
            {filteredContracts.length === 0 ? (
                <EmptyState
                    icon={<DocumentIcon />}
                    title={filter === 'All' ? 'No contracts yet' : `No ${filter.toLowerCase()} contracts`}
                    description={
                        filter === 'All'
                            ? 'Create your first contract to get started.'
                            : `There are no contracts in the ${filter.toLowerCase()} status.`
                    }
                />
            ) : (
                <div className="overflow-x-auto rounded-lg border border-gray-200">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Contract Name
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Blueprint
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Status
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Created
                                </th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredContracts.map((contract) => (
                                <tr key={contract.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-gray-900">
                                            {contract.name}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm text-gray-500">
                                            {getBlueprintName(contract.blueprintId)}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <StatusBadge status={contract.status} size="sm" />
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm text-gray-500">
                                            {format(new Date(contract.createdAt), 'MMM d, yyyy')}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right">
                                        <ContractActions
                                            contract={contract}
                                            compact
                                            onView={() => onView(contract)}
                                            onEdit={() => onEdit(contract)}
                                            onApprove={() => onApprove(contract)}
                                            onSend={() => onSend(contract)}
                                            onSign={() => onSign(contract)}
                                            onLock={() => onLock(contract)}
                                            onRevoke={() => onRevoke(contract)}
                                            onDelete={() => onDelete(contract)}
                                        />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
