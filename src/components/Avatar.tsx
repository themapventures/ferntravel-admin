import Image from 'next/image';

interface AvatarProps {
  name: string | null;
  photoUrl?: string | null;
  size?: number;
  fontSize?: number;
}

export default function Avatar({ name, photoUrl, size = 36, fontSize = 12 }: AvatarProps) {
  if (photoUrl) {
    return (
      <Image
        src={photoUrl}
        alt={name ?? 'Avatar'}
        width={size}
        height={size}
        className="rounded-full object-cover shrink-0"
        style={{ width: size, height: size }}
        unoptimized
      />
    );
  }

  const initials = (name ?? '??').slice(0, 2).toUpperCase();
  return (
    <div
      className="rounded-full flex items-center justify-center shrink-0 font-bold"
      style={{ width: size, height: size, background: '#f2a93b', color: '#1a1a1a', fontSize, fontFamily: 'var(--font-inter)' }}
    >
      {initials}
    </div>
  );
}
