export function BrandLogo({ className = "w-8 h-8 rounded-lg" }: { className?: string }) {
  return (
    <picture className="inline-flex shrink-0">
      <source srcSet="/fav_icon.webp" type="image/webp" />
      <img
        src="/fav_icon.png"
        alt="Think to Type logo"
        width={32}
        height={32}
        className={`${className} object-contain`}
      />
    </picture>
  );
}
