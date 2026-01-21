/**
 * Signature Field Component
 * Canvas-based signature capture with clear functionality
 */

import { useRef, useEffect, useState, forwardRef, useImperativeHandle } from 'react';

interface SignatureFieldProps {
    label?: string;
    value?: string;
    onChange?: (dataUrl: string | null) => void;
    disabled?: boolean;
    error?: string;
    required?: boolean;
}

export interface SignatureFieldRef {
    clear: () => void;
    getDataUrl: () => string | null;
}

export const SignatureField = forwardRef<SignatureFieldRef, SignatureFieldProps>(
    ({ label, value, onChange, disabled = false, error, required }, ref) => {
        const canvasRef = useRef<HTMLCanvasElement>(null);
        const [isDrawing, setIsDrawing] = useState(false);
        const [hasSignature, setHasSignature] = useState(!!value);

        useImperativeHandle(ref, () => ({
            clear: () => {
                const canvas = canvasRef.current;
                if (canvas) {
                    const ctx = canvas.getContext('2d');
                    if (ctx) {
                        ctx.fillStyle = '#ffffff';
                        ctx.fillRect(0, 0, canvas.width, canvas.height);
                        setHasSignature(false);
                        onChange?.(null);
                    }
                }
            },
            getDataUrl: () => {
                const canvas = canvasRef.current;
                return canvas && hasSignature ? canvas.toDataURL('image/png') : null;
            },
        }));

        // Initialize canvas
        useEffect(() => {
            const canvas = canvasRef.current;
            if (!canvas) return;

            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            // Set canvas size
            canvas.width = canvas.offsetWidth;
            canvas.height = canvas.offsetHeight;

            // Fill with white background
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Load existing signature if provided
            if (value) {
                const img = new Image();
                img.onload = () => {
                    ctx.drawImage(img, 0, 0);
                    setHasSignature(true);
                };
                img.src = value;
            }

            // Configure drawing style
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 2;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
        }, [value]);

        const getCoordinates = (e: React.MouseEvent | React.TouchEvent) => {
            const canvas = canvasRef.current;
            if (!canvas) return { x: 0, y: 0 };

            const rect = canvas.getBoundingClientRect();

            if ('touches' in e) {
                return {
                    x: e.touches[0].clientX - rect.left,
                    y: e.touches[0].clientY - rect.top,
                };
            }

            return {
                x: e.clientX - rect.left,
                y: e.clientY - rect.top,
            };
        };

        const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
            if (disabled) return;

            const canvas = canvasRef.current;
            const ctx = canvas?.getContext('2d');
            if (!ctx) return;

            setIsDrawing(true);
            const { x, y } = getCoordinates(e);
            ctx.beginPath();
            ctx.moveTo(x, y);
        };

        const draw = (e: React.MouseEvent | React.TouchEvent) => {
            if (!isDrawing || disabled) return;

            const canvas = canvasRef.current;
            const ctx = canvas?.getContext('2d');
            if (!ctx) return;

            const { x, y } = getCoordinates(e);
            ctx.lineTo(x, y);
            ctx.stroke();
        };

        const stopDrawing = () => {
            if (!isDrawing) return;

            setIsDrawing(false);
            setHasSignature(true);

            const canvas = canvasRef.current;
            if (canvas) {
                const dataUrl = canvas.toDataURL('image/png');
                onChange?.(dataUrl);
            }
        };

        const clearSignature = () => {
            const canvas = canvasRef.current;
            const ctx = canvas?.getContext('2d');
            if (!ctx || !canvas) return;

            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            setHasSignature(false);
            onChange?.(null);
        };

        return (
            <div className="space-y-1">
                {label && (
                    <label className="block text-sm font-medium text-gray-700">
                        {label}
                        {required && <span className="text-red-500 ml-1">*</span>}
                    </label>
                )}

                <div className={`
          relative border rounded-lg overflow-hidden
          ${error ? 'border-red-500' : 'border-gray-300'}
          ${disabled ? 'bg-gray-100 cursor-not-allowed' : 'bg-white cursor-crosshair'}
        `}>
                    <canvas
                        ref={canvasRef}
                        className="w-full h-32 touch-none"
                        onMouseDown={startDrawing}
                        onMouseMove={draw}
                        onMouseUp={stopDrawing}
                        onMouseLeave={stopDrawing}
                        onTouchStart={startDrawing}
                        onTouchMove={draw}
                        onTouchEnd={stopDrawing}
                    />

                    {!disabled && (
                        <button
                            type="button"
                            onClick={clearSignature}
                            className="absolute top-2 right-2 px-2 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded transition-colors"
                        >
                            Clear
                        </button>
                    )}

                    {!hasSignature && !disabled && (
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <span className="text-gray-400 text-sm">Sign here</span>
                        </div>
                    )}
                </div>

                {error && (
                    <p className="text-sm text-red-600">{error}</p>
                )}
            </div>
        );
    }
);

SignatureField.displayName = 'SignatureField';
