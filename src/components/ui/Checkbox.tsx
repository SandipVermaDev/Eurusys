/**
 * @fileoverview Reusable checkbox component with label
 */

import type { InputHTMLAttributes } from 'react';
import { forwardRef } from 'react';

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
    label?: string;
    error?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
    ({ label, error, className = '', id, ...props }, ref) => {
        const checkboxId = id || label?.toLowerCase().replace(/\s+/g, '-');

        return (
            <div className="flex items-start">
                <div className="flex items-center h-5">
                    <input
                        ref={ref}
                        id={checkboxId}
                        type="checkbox"
                        className={`
              h-4 w-4
              text-blue-600
              border-gray-300 rounded
              focus:ring-blue-500
              disabled:opacity-50 disabled:cursor-not-allowed
              ${error ? 'border-red-500' : ''}
              ${className}
            `}
                        {...props}
                    />
                </div>
                {label && (
                    <div className="ml-2">
                        <label
                            htmlFor={checkboxId}
                            className="text-sm text-gray-700 cursor-pointer"
                        >
                            {label}
                        </label>
                        {error && (
                            <p className="text-sm text-red-600">{error}</p>
                        )}
                    </div>
                )}
            </div>
        );
    }
);

Checkbox.displayName = 'Checkbox';
