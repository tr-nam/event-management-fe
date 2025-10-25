import React from 'react';

export default function ImageWithFallback({ 
    src, 
    alt, 
    fallback = '/assets/no-image.svg',
    className = '',
    ...props 
}) {
    const handleError = (e) => {
        if (e.target.src !== fallback) {
            e.target.src = fallback;
        }
    };

    return (
        <img
            src={src || fallback}
            alt={alt}
            className={className}
            onError={handleError}
            {...props}
        />
    );
}
