// Mapa pixelado de Minas Gerais (estilo mapa de jogo Pokémon) com a loja marcada em Belo Horizonte.
// A imagem (public/pokemon/mapa-mg.png) vem do contorno oficial do IBGE; o pino é posicionado em %.
const BH = { left: 61.3, top: 62.3 }

export default function MapaMG() {
  return (
    <figure
      className="palco palco-mapa"
      title="Yellow Duck TCG · Belo Horizonte, MG"
      aria-label="Mapa de Minas Gerais com a loja marcada em Belo Horizonte"
    >
      <div className="relative w-full">
        <img src="/pokemon/mapa-mg.png" alt="" aria-hidden="true" draggable="false" className="block h-auto w-full" />
        <div className="mapa-pino" style={{ left: `${BH.left}%`, top: `${BH.top}%` }}>
          <span className="mapa-rotulo">Belo Horizonte</span>
          <svg viewBox="0 0 9 15" width="20" height="33" shapeRendering="crispEdges" aria-hidden="true">
            <path fill="#7a1018" d="M2 0h5v1h1v1h1v5H8v1H7v1H2V8H1V7H0V2h1V1h1z" />
            <path fill="#e0393e" d="M2 1h5v1h1v5H7v1H2V7H1V2h1z" />
            <path fill="#ff8a8a" d="M2 2h2v1h1v1H3v1H2z" />
            <path fill="#a8b0c4" d="M4 9h1v5H4z" />
            <path fill="#5b6690" d="M4 14h1v1H4z" />
          </svg>
        </div>
      </div>
    </figure>
  )
}
