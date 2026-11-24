// Faixa de título de cada página: painel de jogo com um Pokémon ao lado e nuvens ao fundo.
// `pokemon` é o nome do arquivo em public/pokemon (sem .webp). O desenho é só enfeite.
function Cloud({ className }) {
  return (
    <svg viewBox="0 0 64 28" aria-hidden="true" className={`palco-nuvem ${className}`}>
      <g fill="currentColor">
        <circle cx="18" cy="18" r="9" />
        <circle cx="32" cy="12" r="12" />
        <circle cx="46" cy="18" r="9" />
        <rect x="12" y="18" width="40" height="9" rx="4.5" />
      </g>
    </svg>
  )
}

// `fala`: texto em caixa de conversa de jogo, no lugar do subtítulo (o Pokémon "fala" com você).
export default function PageHeader({ pokemon, title, subtitle, fala, actions }) {
  return (
    <header className="palco">
      <Cloud className="right-40 top-2 w-20" />
      <Cloud className="right-72 top-9 hidden w-14 sm:block" />
      <Cloud className="left-1/2 top-3 hidden w-12 md:block" />

      <div className="relative z-10 w-full py-4 pl-5 pr-24 sm:py-5 sm:pr-40 md:pl-7 md:pr-48">
        <h1 className="palco-titulo text-xl font-extrabold text-gold-400 sm:text-2xl">{title}</h1>
        {fala ? (
          <div className="caixa-fala" role="status">
            {fala}
            <span aria-hidden="true" className="caixa-fala-seta">
              ▼
            </span>
          </div>
        ) : (
          subtitle && <p className="mt-1 max-w-2xl text-sm text-gray-300">{subtitle}</p>
        )}
        {actions && <div className="mt-3 flex flex-wrap items-center gap-2">{actions}</div>}
      </div>

      {pokemon && (
        <>
          <span aria-hidden="true" className="palco-sombra" />
          <img src={`/pokemon/${pokemon}.webp`} alt="" aria-hidden="true" draggable="false" className="palco-pkm" />
        </>
      )}
    </header>
  )
}
