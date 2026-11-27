import React from 'react';
import { Link } from 'react-router-dom';

/**
 * RuralMed Connect Handshake-Capsule Logo Component
 * Symbolizes healthcare connection & medicine delivery across rural communities
 */
const Logo = ({
  size = 'md', // 'xs', 'sm', 'md', 'lg', 'xl'
  showText = false,
  showSubtitle = false,
  asLink = false,
  to = '/',
  className = '',
  imageClassName = '',
  iconBox = true,
  iconBoxClassName = '',
  textClassName = '',
}) => {
  const sizeMap = {
    xs: { box: 'h-7 px-1.5 rounded-lg', img: 'h-4 w-auto', text: 'text-sm', sub: 'text-[9px]' },
    sm: { box: 'h-8 px-2 rounded-lg', img: 'h-5 w-auto', text: 'text-base', sub: 'text-[9px]' },
    md: { box: 'h-10 px-2.5 rounded-xl', img: 'h-6 sm:h-7 w-auto', text: 'text-xl', sub: 'text-[10px]' },
    lg: { box: 'h-14 px-3 rounded-2xl', img: 'h-9 w-auto', text: 'text-2xl', sub: 'text-xs' },
    xl: { box: 'h-20 px-4 rounded-3xl', img: 'h-12 w-auto', text: 'text-3xl', sub: 'text-sm' },
  };

  const currentSize = sizeMap[size] || sizeMap.md;

  const content = (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      {iconBox ? (
        <div
          className={`bg-white/10 dark:bg-white/15 border border-white/20 flex items-center justify-center shadow-sm backdrop-blur-xs transition-all hover:scale-105 ${currentSize.box} ${iconBoxClassName}`}
        >
          <img
            src="/logo.png"
            alt="RuralMed Connect Logo"
            className={`${currentSize.img} object-contain drop-shadow-sm ${imageClassName}`}
          />
        </div>
      ) : (
        <img
          src="/logo.png"
          alt="RuralMed Connect Logo"
          className={`${currentSize.img} object-contain drop-shadow-sm ${imageClassName}`}
        />
      )}

      {showText && (
        <div className="leading-tight">
          <span className={`font-bold tracking-tight text-white flex items-center gap-1.5 ${currentSize.text} ${textClassName}`}>
            RuralMed <span className="text-[#A7D3A6] font-extrabold">Connect</span>
          </span>
          {showSubtitle && (
            <p className={`text-[#E9E4F5] dark:text-[#A8A1C0] leading-none ${currentSize.sub}`}>
              Smart Rural Medicine Ecosystem
            </p>
          )}
        </div>
      )}
    </div>
  );

  if (asLink) {
    return (
      <Link to={to} className="flex-shrink-0 group">
        {content}
      </Link>
    );
  }

  return content;
};

export default Logo;
