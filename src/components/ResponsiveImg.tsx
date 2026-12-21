import { IMG, IMG_M, type ImageKey } from "@/data/images";

/** Imagem decorativa que, no celular, baixa a versão leve (IMG_M) em vez da do computador. */
export default function ResponsiveImg({ k, className }: { k: ImageKey; className?: string }) {
  const mobile = IMG_M[k];
  return (
    <picture className="rimg">
      {mobile && <source media="(max-width: 699px)" srcSet={mobile} />}
      <img className={className} src={IMG[k]} alt="" loading="lazy" decoding="async" />
    </picture>
  );
}
