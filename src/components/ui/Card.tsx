/**
 * Card Component
 * Container component for content sections
 */

import type { ReactNode, HTMLAttributes } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
    children: ReactNode;
}

export function Card({ children, className = '', ...props }: CardProps) {
    return (
        <div
            className={`bg-white rounded-lg shadow-md border border-gray-200 ${className}`}
            {...props}
        >
            {children}
        </div>
    );
}

interface CardHeaderProps extends HTMLAttributes<HTMLDivElement> {
    children: ReactNode;
}

export function CardHeader({ children, className = '', ...props }: CardHeaderProps) {
    return (
        <div
            className={`px-6 py-4 border-b border-gray-200 ${className}`}
            {...props}
        >
            {children}
        </div>
    );
}

interface CardContentProps extends HTMLAttributes<HTMLDivElement> {
    children: ReactNode;
}

export function CardContent({ children, className = '', ...props }: CardContentProps) {
    return (
        <div className={`px-6 py-4 ${className}`} {...props}>
            {children}
        </div>
    );
}

interface CardFooterProps extends HTMLAttributes<HTMLDivElement> {
    children: ReactNode;
}

export function CardFooter({ children, className = '', ...props }: CardFooterProps) {
    return (
        <div
            className={`px-6 py-4 border-t border-gray-200 bg-gray-50 rounded-b-lg ${className}`}
            {...props}
        >
            {children}
        </div>
    );
}
