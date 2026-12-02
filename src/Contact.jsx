import { PHONE, WHATS, SOCIAL } from './data'

// Sem formulário: o contato vai direto para o WhatsApp, com a mensagem já escrita conforme o público
// (e a cota escolhida no catálogo, quando houver).
const COPY = {
  lojista: {
    title: ['Vem pra', 'Rede Attini.'],
    lead: 'Seja o construtor do seu sucesso. Chame a Tina no WhatsApp: um consultor da rede entende sua loja e mostra quanto ela pode ganhar comprando em rede.',
    msg: 'Olá! Tenho uma loja de materiais de construção e quero saber como fazer parte da Rede Attini.',
    btn: 'Quero ser Attini',
  },
  industria: {
    title: ['Leve sua marca', 'para a rede.'],
    lead: 'Fale com o nosso time comercial pelo WhatsApp. A gente responde com o tamanho da rede na sua categoria e os espaços disponíveis.',
    msg: 'Olá! Sou de uma indústria e quero levar minha marca para a Rede Attini.',
    btn: 'Quero vender para a rede',
  },
}

const WaIcon = () => (
  <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-3.4-.9-2.8-1.2-4.6-4.1-4.8-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2.1 1-2.4c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.3 0 .5l-.3.5-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l2 .9c.3.1.5.2.5.3.1.2.1.7-.2 1.3Z" /></svg>
)

export default function Contact({ tab, setTab, preset }) {
  const c = COPY[tab]
  const msg = c.msg + (tab === 'industria' && preset ? ` Tenho interesse em: ${preset.v}.` : '')
  const wa = `https://wa.me/${WHATS}?text=${encodeURIComponent(msg)}`

  return (
    <section className="contact" id="contato">
      <div className="wrap contact-grid">
        <div className="contact-copy">
          <p className="eyebrow">Fale com a Attini</p>
          <h2 className="h2 split">{c.title.map(l => <span className="line" key={l}><span>{l}</span></span>)}</h2>
          <p className="lead reveal-up">{c.lead}</p>

          <div className="tabs contact-tabs" role="tablist" aria-label="Quem está falando">
            {[['lojista', 'Sou lojista'], ['industria', 'Sou indústria']].map(([k, l]) => (
              <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>
            ))}
            <i style={{ transform: `translateX(${tab === 'industria' ? 100 : 0}%)` }} />
          </div>

          <ul className="contact-alt reveal-up">
            <li><span>Telefone</span><a href={`tel:+${WHATS}`}>{PHONE}</a></li>
            <li><span>Redes</span>
              <a href={SOCIAL.instagram} target="_blank" rel="noopener">Instagram</a>
              <a href={SOCIAL.linkedin} target="_blank" rel="noopener">LinkedIn</a>
              <a href={SOCIAL.facebook} target="_blank" rel="noopener">Facebook</a>
            </li>
            {tab === 'lojista' && <li><span>Ficha</span><a href="/cadastro">Prefere preencher o cadastro completo? →</a></li>}
          </ul>
        </div>

        <a className="wa-card reveal-up" href={wa} target="_blank" rel="noopener" data-cursor="WhatsApp">
          <figure>
            <img src="/img/tina.webp" alt="Tina, atendente da Rede Attini" loading="lazy" width="1000" height="1000" />
            <figcaption><i /> Fale com a Tina<span>Atendimento em horário comercial</span></figcaption>
          </figure>
          <span className="wa-btn">
            <WaIcon />
            <span><b>{c.btn}</b><small>Chamar no WhatsApp · {PHONE}</small></span>
            <span aria-hidden="true">→</span>
          </span>
        </a>
      </div>
    </section>
  )
}
