import { AudioLines, Brush, Camera, ChartNoAxesCombined, Clapperboard, Coins, Cpu, Gamepad2, Headphones, Layers, Mic, Palette, PencilLine, Play, ScanLine, Smartphone, Sparkles, Trophy } from 'lucide-react'

const instruments = {
  film: [Clapperboard, Camera],
  design: [Palette, Brush],
  sound: [Headphones, AudioLines],
  writing: [Mic, PencilLine],
  social: [Smartphone, Play],
  technology: [Cpu, Sparkles],
  business: [ChartNoAxesCombined, Coins],
  gaming: [Gamepad2, Trophy],
}

export default function TrackArtwork({ kind }) {
  const [Instrument, Detail] = instruments[kind] ?? [Layers, ScanLine]
  return <div className="track-instrument" aria-hidden="true">
    <span className="instrument-axis" />
    <Instrument className="instrument-main" strokeWidth={1.35} />
    <Detail className="instrument-detail" strokeWidth={1.7} />
  </div>
}
