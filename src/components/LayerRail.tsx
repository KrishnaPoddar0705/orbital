import { LAYERS } from '../data'
import { useOrbital } from '../state/orbitalStore'

export function LayerRail({ onSelect }: { onSelect: (layerIndex: number) => void }) {
  const { activeLayer } = useOrbital()
  return (
    <nav className="pointer-events-auto flex flex-col gap-[2px]" aria-label="Space stack layers">
      {LAYERS.map((layer) => {
        const active = activeLayer === layer.index
        return (
          <button
            key={layer.id}
            type="button"
            onClick={() => onSelect(layer.index)}
            className={`rail-item group flex items-baseline gap-3 border-l px-3 py-[7px] text-left transition-colors duration-500 ${
              active ? 'border-accent' : 'border-line hover:border-line-strong'
            }`}
          >
            <span className={`micro-index transition-opacity ${active ? 'opacity-100' : 'opacity-40'}`}>
              {String(layer.index).padStart(2, '0')}
            </span>
            <span
              className={`micro-label transition-colors duration-500 ${
                active ? 'text-ink' : 'text-ink-faint group-hover:text-ink-dim'
              }`}
            >
              {layer.name}
            </span>
          </button>
        )
      })}
    </nav>
  )
}
