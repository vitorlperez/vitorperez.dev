// domMax = domAnimation + layout/layoutId + drag. Chunk assíncrono: só desce quando uma ilha
// com <MotionProvider features="max"> monta (ex.: demo com lista reordenando via `layout`).
import { domMax } from "framer-motion";

export default domMax;
