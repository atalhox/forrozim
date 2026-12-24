import { useEffect } from 'react';

// Impede a tela de apagar enquanto `ativa`. Nem todo aparelho oferece o recurso.
export function useTelaAcesa(ativa) {
  useEffect(() => {
    if (!ativa || !navigator.wakeLock) return;
    let trava = null;
    let encerrado = false;

    navigator.wakeLock
      .request('screen')
      .then((nova) => {
        if (encerrado) nova.release();
        else trava = nova;
      })
      .catch(() => {}); // Recusado, por exemplo, com bateria fraca

    return () => {
      encerrado = true;
      trava?.release();
    };
  }, [ativa]);
}
