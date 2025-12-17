import React, { forwardRef } from 'react';
import Image from 'next/image';
import AIWebImage, { AIWebImageHandle } from './AIWebImage';

interface SmartImageProps extends Omit<React.ComponentProps<typeof Image>, 'src' | 'alt'> {
  src: string;
  type?: string; 
  onImageLoad?: (base64: string) => void;
  hideDefaultButton?: boolean;
  readOnly?: boolean;
  alt?: string;
}

const SmartImage = forwardRef<AIWebImageHandle, SmartImageProps>(({ src, type = "CARD", className, alt, style, onImageLoad, hideDefaultButton, readOnly, ...props }, ref) => {
  const pattern = /^\[WEB_IMG:\s*(?:([A-Z]+)\s*\|\s*)?(.*?)\]$/i;
  const match = src.match(pattern);

  if (match) {
    const embeddedType = match[1];
    const description = match[2];
    const finalType = embeddedType || type;

    return (
      <AIWebImage 
        ref={ref}
        type={finalType} 
        description={description} 
        className={className} 
        alt={alt}
        style={style}
        onImageLoad={onImageLoad}
        hideDefaultButton={hideDefaultButton || readOnly}
      />
    );
  }

  // Determinar dimensiones según el tipo
  const getDimensions = () => {
    switch (type) {
      case 'HERO':
        return { width: 1920, height: 1080 };
      case 'CARD':
        return { width: 800, height: 600 };
      default:
        return { width: 800, height: 600 };
    }
  };

  const { width, height } = getDimensions();
  const isDataUrl = src.startsWith('data:');

  // Para data URLs, necesitamos usar un div con background o img normal
  // ya que next/image tiene limitaciones con data URLs
  if (isDataUrl) {
    return (
      <img 
        src={src} 
        alt={alt || 'Image'} 
        className={className} 
        style={style} 
        {...props} 
      />
    );
  }

  return (
    <Image 
      src={src} 
      alt={alt || 'Image'} 
      className={className}
      width={width}
      height={height}
      style={style}
      loading={type === 'HERO' ? undefined : 'lazy'}
      priority={type === 'HERO'}
      {...props}
    />
  );
});

SmartImage.displayName = "SmartImage";

export default SmartImage;
