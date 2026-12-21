import Image from "next/image";

export function Backdrop({ prominent = false }: { prominent?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-unn-950"
    >
      <div className="absolute inset-x-0 top-0 h-2/3 bg-linear-to-b from-unn-900/80 to-transparent" />
      <Image
        src="/unn-crest-mark.png"
        alt=""
        width={217}
        height={272}
        priority={prominent}
        className={
          prominent
            ? "absolute -bottom-[4%] -right-[28%] h-[62%] w-auto opacity-[0.12] sm:-right-[10%] lg:hidden"
            : "absolute -bottom-16 right-[-4rem] h-[32rem] w-auto opacity-[0.07] lg:right-[6%]"
        }
      />
    </div>
  );
}
