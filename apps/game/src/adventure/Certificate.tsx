import { BlockIcon } from '../blocks/BlockIcon';
import { Picture } from '../menu/Picture';
import { Island } from '../menu/Island';
import { BoltPortrait } from '../world/BoltPortrait';
import englishCopy from '../i18n/english/Certificate.json';
import { message, display } from '../i18n/messages';
import { buildLabel } from '../lib/build';
import { useRef, useState } from 'react';
import type { Look } from '@codeforge/content';
import { drawFace } from '../world/Face';
import { writtenDate } from '../lib/writtenDate';
import { download } from '../lib/download';
import { actionError } from '../lib/actionError';
export default function Certificate({
  name,
  skills,
  loopSkills,
  look,
  back,
}: {
  name: string;
  skills: string[];
  loopSkills: string[];
  look: Look;
  back: () => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null),
    [error, fail] = useState('');
  function certificateFile() {
    const canvas = ref.current!,
      c = canvas.getContext('2d');
    if (!c) throw new Error('Certificate canvas is unavailable');
    c.fillStyle = '#fff3d5';
    c.fillRect(0, 0, 1000, canvas.height);
    c.strokeStyle = '#317368';
    c.lineWidth = 10;
    c.strokeRect(24, 24, 952, canvas.height - 48);
    c.fillStyle = '#25414b';
    c.font = 'bold 25px sans-serif';
    c.fillText(message(englishCopy.labBanner), 65, 90);
    c.font = 'bold 58px Georgia';
    c.fillText(message(englishCopy.inventorCertificate), 64, 184);
    c.font = 'bold 48px sans-serif';
    c.fillText(name, 66, 266);
    c.font = '25px sans-serif';
    c.fillText(writtenDate(new Date()), 68, 315);
    c.fillText(message(englishCopy.robotCompanionRobot), 68, 352);
    const bolt = document.createElement('canvas');
    bolt.width = bolt.height = 240;
    document.body.appendChild(bolt);
    try {
      drawFace(bolt, 'proud', false, look);
      c.drawImage(bolt, 710, 74, 210, 210);
    } finally {
      bolt.remove();
    }
    let y = 390;
    c.font = '26px sans-serif';
    for (const skill of [
      ...skills,
      ...(loopSkills.length ? [englishCopy.loopCanyon, ...loopSkills] : []),
    ]) {
      c.font =
        skill === 'Loop Canyon' ? 'bold 32px Georgia' : '26px sans-serif';
      let line = '';
      for (const word of message(skill).split(' ')) {
        if (c.measureText(line + ' ' + word).width > 835) {
          c.fillText(line, 70, y);
          y += 33;
          line = '';
        }
        line += (line ? ' ' : '') + word;
      }
      c.fillText(line, 70, y);
      y += 54;
    }
    c.font = '17px sans-serif';
    c.fillText(buildLabel(), 68, canvas.height - 34);
    // Encode inside the gesture so download and native sharing are available
    // even when the browser postpones background canvas encoding.
    const png = canvas.toDataURL('image/png');
    if (!png.startsWith('data:image/png;base64,'))
      throw new Error('Could not encode the certificate');
    const bytes = Uint8Array.from(atob(png.slice(png.indexOf(',') + 1)), (c) =>
      c.charCodeAt(0),
    );
    return new File([bytes], 'codeforge-certificate.png', {
      type: 'image/png',
    });
  }
  async function exportImage(share: boolean) {
    try {
      const file = certificateFile();
      if (share) await navigator.share({ files: [file] });
      else download(file, file.name);
      fail('');
    } catch (e) {
      if (!(e instanceof DOMException && e.name === 'AbortError'))
        fail(actionError(e));
    }
  }
  const share =
    typeof navigator.share === 'function' &&
    navigator.canShare?.({
      files: [new File([], 'codeforge-certificate.png', { type: 'image/png' })],
    });
  return (
    <main className="payoff-stage award-scene">
      <Island canyon={loopSkills.length > 0} />
      <div className="stage-content award-plaque">
        <div className="award-stars">
          <BlockIcon name="star" />
          <BlockIcon name="star" />
          <BlockIcon name="star" />
        </div>
        <h1>{message(englishCopy.inventorCertificate)}</h1>
        <BoltPortrait look={look} waving mood="proud" />
        <strong>{name}</strong>
        <p>{writtenDate(new Date())}</p>
        <canvas
          className="sr-only"
          width="1000"
          height={loopSkills.length ? 1030 : 780}
          ref={ref}
          role="img"
          aria-label={
            message(englishCopy.nameSCertificateRobotCompanionRobot, { name }) +
            [...skills, ...loopSkills].map((skill) => message(skill)).join(' ')
          }
        />
        <div className="stage-buttons">
          <button onClick={() => void exportImage(false)}>
            <Picture icon="down" label={message(englishCopy.saveImage)} />
          </button>
          {share && (
            <button onClick={() => void exportImage(true)}>
              <Picture icon="forward" label={message(englishCopy.share)} />
            </button>
          )}
          <button onClick={back}>
            <Picture icon="back" label={message(englishCopy.backToSkills)} />
          </button>
        </div>
        {error && <p role="alert">{display(error)}</p>}
      </div>
    </main>
  );
}
