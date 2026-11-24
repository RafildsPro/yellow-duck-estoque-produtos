import { useEffect, useState } from 'react'

// Frases que o Psyduck diz depois do cumprimento. Uma é sorteada a cada vez que a página abre.
const FRASES = [
  'Quack! Que tal dar uma olhada no estoque?',
  'Tem que estocar todos!',
  'O Psyduck está de olho nas prateleiras.',
  'Hoje pode sair uma carta rara por aí!',
  'Cada pack no seu lugar, cada venda anotada.',
  'Vamos fazer essa loja crescer?',
  'Seu estoque, suas regras. Quack!',
  'Boas vendas para a gente hoje!',
]

const VELOCIDADE_MS = 26

// Bom dia, boa tarde ou boa noite pelo horário de São Paulo, não pelo de quem abriu o site.
function saudacao(agora = new Date()) {
  const hora = Number(
    agora.toLocaleString('pt-BR', { hour: 'numeric', hourCycle: 'h23', timeZone: 'America/Sao_Paulo' }),
  )
  if (hora < 12) return 'Bom dia'
  if (hora < 18) return 'Boa tarde'
  return 'Boa noite'
}

const semAnimacao = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// Caixa de conversa de jogo: o texto aparece letra por letra e a setinha pisca no fim.
export default function FalaDaLoja() {
  const [texto] = useState(
    () => `${saudacao()}! Bem-vindo à Yellow Duck.\n${FRASES[Math.floor(Math.random() * FRASES.length)]}`,
  )
  const [escritas, setEscritas] = useState(() => (semAnimacao() ? texto.length : 0))

  useEffect(() => {
    if (escritas >= texto.length) return undefined
    const timer = setTimeout(() => setEscritas((n) => n + 1), VELOCIDADE_MS)
    return () => clearTimeout(timer)
  }, [escritas, texto])

  const pronto = escritas >= texto.length

  return (
    <div className="caixa-fala" role="status">
      {/* leitores de tela recebem a frase inteira de uma vez, sem a digitação */}
      <span className="sr-only">{texto}</span>
      {/* o resto do texto fica invisível só para a caixa já nascer do tamanho final */}
      <span aria-hidden="true" className="whitespace-pre-line">
        {texto.slice(0, escritas)}
        <span className="invisible">{texto.slice(escritas)}</span>
      </span>
      {pronto && (
        <span aria-hidden="true" className="caixa-fala-seta">
          ▼
        </span>
      )}
    </div>
  )
}
