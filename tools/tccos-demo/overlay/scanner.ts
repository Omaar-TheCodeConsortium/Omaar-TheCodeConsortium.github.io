// Stands in for the camera scanner: it "finds" the next sample tag after a moment, and never asks for the camera.
const TAGS = ['AST-1008', 'AST-1014', 'AST-1001'];
let turn = 0;
export class BrowserMultiFormatReader {
  private timer: ReturnType<typeof setTimeout> | undefined;
  async listVideoInputDevices() { return [{ deviceId: 'sample' }]; }
  decodeFromVideoDevice(_id: string, _video: unknown, found: (result: { getText: () => string }) => void) {
    this.timer = setTimeout(() => { const tag = TAGS[turn % TAGS.length]; turn += 1; found({ getText: () => tag }); }, 1800);
    return Promise.resolve();
  }
  reset() { clearTimeout(this.timer); }
}
