/**
 * Status Badge Component
 * Displays contract status with appropriate styling
 */

import type { ContractStatus } from '../../domain/types';
import { STATUS_CONFIG } from '../../domain/types';

interface StatusBadgeProps {
    status: ContractStatus;
    showDescription?: boolean;
    size?: 'sm' | 'md' | 'lg';
}

export function StatusBadge({ status, showDescription = false, size = 'md' }: StatusBadgeProps) {
    const config = STATUS_CONFIG[status];

    const sizeClasses = {
        sm: 'text-xs px-2 py-0.5',
        md: 'text-sm px-2.5 py-1',
        lg: 'text-base px-3 py-1.5',
    };

    return (
        <div className="inline-flex flex-col items-start">
            <span
                className={`
          inline-flex items-center font-medium rounded-full
          ${config.bgColor} ${config.color}
          ${sizeClasses[size]}
        `}
            >
                {config.label}
            </span>
            {showDescription && (
                <span className="text-xs text-gray-500 mt-1">{config.description}</span>
            )}
        </div>
    );
}

/**
 * Status Timeline Component
 * Shows the contract lifecycle progress
 */
interface StatusTimelineProps {
    currentStatus: ContractStatus;
}

const LIFECYCLE_ORDER: ContractStatus[] = ['CREATED', 'APPROVED', 'SENT', 'SIGNED', 'LOCKED'];

export function StatusTimeline({ currentStatus }: StatusTimelineProps) {
    const currentIndex = currentStatus === 'REVOKED'
        ? -1
        : LIFECYCLE_ORDER.indexOf(currentStatus);

    return (
        <div className="flex items-center gap-1 overflow-x-auto pb-2">
            {LIFECYCLE_ORDER.map((status, index) => {
                const config = STATUS_CONFIG[status];
                const isCompleted = index < currentIndex;
                const isCurrent = index === currentIndex;
                const isPending = index > currentIndex;

                return (
                    <div key={status} className="flex items-center flex-shrink-0">
                        {/* Status dot */}
                        <div
                            className={`
                                w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs font-medium
                                ${isCompleted ? 'bg-green-500 text-white' : ''}
                                ${isCurrent ? `${config.bgColor} ${config.color} ring-2 ring-offset-2 ring-blue-500` : ''}
                                ${isPending ? 'bg-gray-200 text-gray-400' : ''}
                                ${currentStatus === 'REVOKED' ? 'bg-gray-200 text-gray-400' : ''}
                            `}
                            title={config.label}
                        >
                            {isCompleted ? '✓' : index + 1}
                        </div>

                        {/* Connector line */}
                        {index < LIFECYCLE_ORDER.length - 1 && (
                            <div
                                className={`
                                    w-4 sm:w-6 h-0.5 mx-0.5 sm:mx-1
                                    ${index < currentIndex ? 'bg-green-500' : 'bg-gray-200'}
                                `}
                            />
                        )}
                    </div>
                );
            })}

            {/* Show revoked indicator if applicable */}
            {currentStatus === 'REVOKED' && (
                <div className="ml-2 flex-shrink-0">
                    <span className="text-xs px-2 py-1 bg-red-100 text-red-700 rounded-full">
                        Revoked
                    </span>
                </div>
            )}
        </div>
    );
}
