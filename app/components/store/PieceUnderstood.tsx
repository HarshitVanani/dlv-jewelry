import ScrollSequence, { type Caption } from './ScrollSequence';

/**
 * "Every piece, understood": scroll puts a DLV solitaire together, part by part.
 * Frames live in /public/sequences/assemble (rendered at /dev/sequence). Replace
 * them with frames from an AI film any time; keep the same names.
 */
const CAPTIONS: Caption[] = [
  { from: 0, to: 0.18, eyebrow: 'Anatomy of a solitaire', title: 'Every piece, understood.', text: 'Keep scrolling to put a DLV solitaire together, one part at a time.', big: true },
  { from: 0.18, to: 0.36, eyebrow: '01 · The band', title: 'Shaped in hallmarked gold', text: '14KT or 18KT gold, BIS hallmarked with its own HUID, then hand-finished in Surat.' },
  { from: 0.36, to: 0.58, eyebrow: '02 · Gallery & claws', title: 'Six claws, one purpose', text: 'The gallery lifts the stone so light can enter from every side. Six claws hold it without hiding it.' },
  { from: 0.58, to: 0.82, eyebrow: '03 · The centre stone', title: 'Grown, not mined', text: 'A CVD lab-grown diamond, cut for brilliance. From one carat, every centre stone has its own IGI report.' },
  { from: 0.84, to: 1.01, eyebrow: 'Finished', title: 'Made for one hand. Yours.', text: 'Choose the shape, the carat and the gold, and watch your own ring come together.', cta: { label: 'Design your ring', href: '/custom-builder' } },
];

export default function PieceUnderstood() {
  return <ScrollSequence id="understood" dir="/sequences/assemble" count={150} bg="#f0e6dc" captions={CAPTIONS} screens={3.4} />;
}
