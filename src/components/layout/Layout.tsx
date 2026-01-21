/**
 * @fileoverview Main layout components with navigation
 */

import type { ReactNode } from 'react';

type Page = 'blueprints' | 'contracts';

interface LayoutProps {
    children: ReactNode;
    currentPage: Page;
    onNavigate: (page: Page) => void;
}

export function Layout({ children, currentPage, onNavigate }: LayoutProps) {
    return (
        <div className="min-h-screen bg-gray-50">
            <header className="bg-white shadow-sm border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <h1 className="text-lg sm:text-xl font-bold text-gray-900 truncate">
                            Contract Management
                        </h1>
                        <nav className="flex gap-1">
                            <button
                                onClick={() => onNavigate('blueprints')}
                                className={`
                                    px-3 sm:px-4 py-2 rounded-lg text-sm font-medium transition-colors
                                    ${currentPage === 'blueprints'
                                        ? 'bg-blue-100 text-blue-700'
                                        : 'text-gray-600 hover:bg-gray-100'
                                    }
                                `}
                            >
                                Blueprints
                            </button>
                            <button
                                onClick={() => onNavigate('contracts')}
                                className={`
                                    px-3 sm:px-4 py-2 rounded-lg text-sm font-medium transition-colors
                                    ${currentPage === 'contracts'
                                        ? 'bg-blue-100 text-blue-700'
                                        : 'text-gray-600 hover:bg-gray-100'
                                    }
                                `}
                            >
                                Contracts
                            </button>
                        </nav>
                    </div>
                </div>
            </header>
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
                {children}
            </main>
        </div>
    );
}

export function PageContainer({ children }: { children: ReactNode }) {
    return (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {children}
        </main>
    );
}

export function PageHeader({
    title,
    action
}: {
    title: string;
    action?: ReactNode;
}) {
    return (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 sm:mb-6">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900">{title}</h2>
            {action && <div className="flex-shrink-0">{action}</div>}
        </div>
    );
}
