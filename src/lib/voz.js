import { useCallback, useEffect, useState } from 'react';

function escolherVoz() {
  const vozes = window.speechSynthesis?.getVoices() ?? [];
  const idioma = (voz) => voz.lang.replace('_', '-').toLowerCase();
  return (
    vozes.find((voz) => idioma(voz) === 'pt-br') ??
    vozes.find((voz) => idioma(voz).startsWith('pt')) ??
    null
  );
}

// `temVoz` é falso enquanto o aparelho não oferecer uma voz em português
export function useVoz() {
  const [voz, setVoz] = useState(null);

  useEffect(() => {
    const sintese = window.speechSynthesis;
    if (!sintese) return;
    const atualizar = () => setVoz(escolherVoz());
    atualizar();
    sintese.addEventListener?.('voiceschanged', atualizar);
    return () => {
      sintese.removeEventListener?.('voiceschanged', atualizar);
      sintese.cancel();
    };
  }, []);

  const falar = useCallback(
    (texto) => {
      if (!voz) return;
      const fala = new window.SpeechSynthesisUtterance(texto);
      fala.voice = voz;
      fala.lang = voz.lang;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(fala);
    },
    [voz],
  );

  const calar = useCallback(() => window.speechSynthesis?.cancel(), []);

  return { temVoz: Boolean(voz), falar, calar };
}
