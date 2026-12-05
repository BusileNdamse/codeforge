import { useEffect, useState } from 'react';
import copy from '../i18n/english/Device.json';
import { message } from '../i18n/messages';

function voiceList() {
  return window.speechSynthesis?.getVoices?.() ?? [];
}
export function useVoiceReport() {
  const [voices, setVoices] = useState(voiceList);
  useEffect(() => {
    const synth = window.speechSynthesis;
    const refresh = () => setVoices(voiceList());
    synth?.addEventListener?.('voiceschanged', refresh);
    refresh();
    return () => synth?.removeEventListener?.('voiceschanged', refresh);
  }, []);
  return (
    voices
      .map((voice) =>
        message(copy.voiceDescription, {
          name: voice.name,
          language: voice.lang,
          service: message(voice.localService ? copy.local : copy.remote),
        }),
      )
      .join('\n') || message(copy.noVoices)
  );
}
