export const IMG = {
  "sala": `${import.meta.env.BASE_URL}images/sala.webp`,
  "av1": `${import.meta.env.BASE_URL}images/av1.jpg`,
  "av2": `${import.meta.env.BASE_URL}images/av2.jpg`,
  "av3": `${import.meta.env.BASE_URL}images/av3.jpg`,
  "astronauta": `${import.meta.env.BASE_URL}images/astronauta.webp`,
  "astronautaFlutuando": `${import.meta.env.BASE_URL}images/astronauta_hero.webp`,
  "cena_estudante": `${import.meta.env.BASE_URL}images/cena_estudante.webp`,
  "cena_gestor": `${import.meta.env.BASE_URL}images/cena_gestor.webp`,
  "foguete": `${import.meta.env.BASE_URL}images/foguete.webp`,
  "gestora_lupa": `${import.meta.env.BASE_URL}images/gestora_lupa.webp`,
  "livro_atlas": `${import.meta.env.BASE_URL}images/livro_atlas.webp`,
  "livro_composicoes": `${import.meta.env.BASE_URL}images/livro_composicoes.webp`,
  "livro_minidicionario": `${import.meta.env.BASE_URL}images/livro_minidicionario.webp`,
  "livro_olho_vivo": `${import.meta.env.BASE_URL}images/livro_olho_vivo.webp`,
  "pf_e_bg": `${import.meta.env.BASE_URL}images/pf_e_bg.webp`,
  "pf_e_cut": `${import.meta.env.BASE_URL}images/pf_e_cut.webp`,
  "pf_f_bg": `${import.meta.env.BASE_URL}images/pf_f_bg.webp`,
  "pf_f_cut": `${import.meta.env.BASE_URL}images/pf_f_cut.webp`,
  "pf_g_bg": `${import.meta.env.BASE_URL}images/pf_g_bg.webp`,
  "pf_g_cut": `${import.meta.env.BASE_URL}images/pf_g_cut.webp`,
  "pf_p_bg": `${import.meta.env.BASE_URL}images/pf_p_bg.webp`,
  "pf_p_cut": `${import.meta.env.BASE_URL}images/pf_p_cut.webp`,
  "app_atividades": `${import.meta.env.BASE_URL}images/app_atividades.webp`
} as const;
export type ImageKey = keyof typeof IMG;

/** Versões mais leves para telas de até 699 px; o computador continua com as de cima. */
const M = (name: string) => `${import.meta.env.BASE_URL}images/${name}_m.webp`;
// Imagem vazia de 1 px: o foguete não aparece no celular, então lá também não é baixado
const NONE = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
export const IMG_M: Partial<Record<ImageKey, string>> = {
  foguete: NONE,
  cena_estudante: M("cena_estudante"),
  cena_gestor: M("cena_gestor"),
  gestora_lupa: M("gestora_lupa"),
  pf_e_bg: M("pf_e_bg"),
  pf_e_cut: M("pf_e_cut"),
  pf_f_bg: M("pf_f_bg"),
  pf_f_cut: M("pf_f_cut"),
  pf_g_bg: M("pf_g_bg"),
  pf_g_cut: M("pf_g_cut"),
  pf_p_bg: M("pf_p_bg"),
  pf_p_cut: M("pf_p_cut"),
};
