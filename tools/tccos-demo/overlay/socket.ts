// Live van positions need the real server, so the demo's socket stays quiet.
const quiet: any = { on: () => quiet, off: () => quiet, emit: () => quiet, disconnect: () => quiet, connect: () => quiet, connected: false };
export const io = () => quiet;
export type Socket = any;
export default io;
