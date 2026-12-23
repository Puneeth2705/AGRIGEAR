import React from 'react';

const Logo = ({
    iconClassName = "h-16 md:h-20 w-auto",
    textClassName = "text-2xl",
    theme = "dark", 
    showText = true,
}) => {
    return (
        <div className="flex items-center">
            <picture>
                <source srcSet="/logo.webp" type="image/webp" />
                <img
                    src="/logo.png"
                    alt="AgriGear Logo"
                    decoding="async"
                    className={`object-contain transition-transform group-hover:scale-105 -mr-1 md:-mr-2 ${iconClassName}`}
                    onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = 'https://ui-avatars.com/api/?name=AG&background=0D8B41&color=fff&rounded=true&bold=true';
                    }}
                />
            </picture>
            {showText && (
                <span className={`font-extrabold tracking-tight ${textClassName} ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    AGRI<span className={theme === 'dark' ? 'text-nature-400' : 'text-nature-600'}>GEAR</span>
                </span>
            )}
        </div>
    );
};

export default Logo;
