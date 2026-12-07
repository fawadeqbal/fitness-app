// The page the app's WebView loads: one body player, driven by commands from the app
// (see src/protocol.ts) and reporting status and taps back. It never touches the network;
// the app downloads the body model once and hands the page the local file.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

import { parse } from './model.js';
import { createPlayer } from './player.js';

const addons = { OrbitControls, Line2, LineGeometry, LineMaterial, RoomEnvironment };
const send = (event) => window.ReactNativeWebView?.postMessage(JSON.stringify(event));

/** file:// reads need XHR: fetch() does not support the file scheme in Android's WebView. */
function readLocal(uri) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('GET', uri);
    xhr.responseType = 'arraybuffer';
    xhr.onload = () =>
      xhr.response ? resolve(new Uint8Array(xhr.response)) : reject(new Error('Empty body model'));
    xhr.onerror = () => reject(new Error('Body model could not be read'));
    xhr.send();
  });
}

let player = null;

const handlers = {
  init(command) {
    if (player) return;
    player = createPlayer({
      container: document.getElementById('stage'),
      loadModel: async () => {
        const bytes = await readLocal(command.modelUri);
        return { ...parse(bytes), source: 'device', bytes: bytes.byteLength };
      },
      tones: command.tones,
      dark: command.dark,
      reduceMotion: command.reduceMotion,
      onStatus: ({ state }) => send({ type: 'status', state }),
      onPick: (muscle) => send({ type: 'pick', muscle }),
      onProgress: ({ t, playing, speed }) => send({ type: 'progress', t, playing, speed }),
      onClip: ({ hasAngles, mistakes }) => send({ type: 'clip', hasAngles, mistakes }),
    });
    player.setScene(command.scene);
    void player.load({ THREE, addons });
  },
  scene: (command) => player?.setScene(command.scene),
  theme: (command) => player?.setTheme(command.dark, command.tones),
  visible: (command) => player?.setVisible(command.visible),
  playback: (command) => player?.setPlayback(command),
  view: (command) => player?.setView(command.view),
  mistake: (command) => player?.setMistake(command.id),
  camera: (command) => player?.moveCamera(command.move),
  cameraMode: (command) =>
    player?.setCameraMode({
      locked: command.isLocked,
      orbiting: command.isOrbiting,
      mirrored: command.isMirrored,
    }),
  look: (command) =>
    player?.setLook({
      style: command.look.style,
      angles: command.look.isAnglesShown,
      kit: command.look.isKitShown,
      floor: command.look.isFloorShown,
    }),
};

window.body3d = {
  receive(json) {
    try {
      const command = JSON.parse(json);
      handlers[command.type]?.(command);
    } catch {
      // A malformed command is dropped; the app re-sends the full scene on its next change.
    }
  },
};
// A lost GPU context leaves an empty canvas: report it so the app shows the 2D body and Retry.
document.addEventListener('webglcontextlost', () => send({ type: 'status', state: 'error' }), true);
document.addEventListener('visibilitychange', () => player?.setVisible(!document.hidden));
send({ type: 'page-ready' });
