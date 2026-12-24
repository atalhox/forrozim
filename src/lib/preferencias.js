// Preferências ficam só no aparelho. Sem armazenamento (ex.: navegação privada),
// o app funciona igual e apenas não lembra delas.
export function lerPreferencia(nome, padrao) {
  try {
    const salvo = JSON.parse(window.localStorage.getItem(`forrozim:${nome}`));
    return typeof salvo === typeof padrao ? salvo : padrao;
  } catch {
    return padrao;
  }
}

export function guardarPreferencia(nome, valor) {
  try {
    window.localStorage.setItem(`forrozim:${nome}`, JSON.stringify(valor));
  } catch {
    // ver comentário acima
  }
}
