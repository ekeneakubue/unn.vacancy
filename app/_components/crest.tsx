import Image from "next/image";

export function Crest({
  className,
  priority = false,
}: {
  className?: string;
  priority?: boolean;
}) {
  return (
    <Image
      src="/unn-crest.png"
      alt=""
      width={217}
      height={272}
      priority={priority}
      className={className}
    />
  );
}
