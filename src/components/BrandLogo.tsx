export function BrandLogo({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <picture
      className={`inline-block shrink-0 overflow-hidden rounded-full bg-white ${className}`}
    >
      <source srcSet="/fav_icon.webp" type="image/webp" />
      <img
        src="/fav_icon.png"
        alt="Think to Type logo"
        width={32}
        height={32}
        className="w-full h-full block object-contain"
      />
    </picture>
  );
}
