"use client";

import { FormEvent, useMemo, useState } from "react";

const WHATSAPP = "5564999533601";

const services = [
  { id: "alongamento", name: "Alongamento natural", time: "2h30–3h", desc: "Comprimento e formato personalizados, com acabamento leve e elegante.", tag: "Transformação" },
  { id: "manutencao", name: "Manutenção", time: "1h30–2h", desc: "Equilíbrio, resistência e renovação do acabamento do seu alongamento.", tag: "Recorrência" },
  { id: "gel", name: "Esmaltação em gel", time: "1h–1h30", desc: "Brilho intenso e praticidade para uma rotina sem retoques constantes.", tag: "Praticidade" },
  { id: "banho", name: "Banho de gel", time: "1h30–2h", desc: "Proteção e estrutura para unhas naturais que quebram com facilidade.", tag: "Proteção" },
  { id: "mani", name: "Manicure & pedicure", time: "1h–2h", desc: "Cuidado clássico, preciso e confortável para mãos e pés.", tag: "Essencial" },
  { id: "spa", name: "Spa dos pés", time: "45–60min", desc: "Uma pausa de cuidado com hidratação e atenção aos detalhes.", tag: "Bem-estar" },
];

const nailModels = [
  { name: "Nude clássico", shape: "Amendoada", tone: "nude", note: "Discreto, elegante e fácil de combinar." },
  { name: "Francesinha fina", shape: "Quadrada suave", tone: "french", note: "Um clássico com acabamento delicado." },
  { name: "Vinho profundo", shape: "Oval", tone: "wine", note: "Sofisticação para dias e eventos especiais." },
  { name: "Rosé translúcido", shape: "Amendoada curta", tone: "rose", note: "Naturalidade com brilho na medida." },
  { name: "Minimalista", shape: "Bailarina", tone: "minimal", note: "Linhas sutis e personalidade sem excessos." },
  { name: "Brilho delicado", shape: "Oval curta", tone: "glow", note: "Luz suave para um resultado refinado." },
];

const slots: Record<string, string[]> = {
  "Ter, 21 jul": ["08:30", "10:30", "14:00", "16:30"],
  "Qua, 22 jul": ["09:00", "13:30", "15:30", "18:00"],
  "Qui, 23 jul": ["08:00", "11:00", "14:30", "17:00"],
  "Sex, 24 jul": ["09:30", "12:30", "15:00", "17:30"],
  "Sáb, 25 jul": ["08:00", "10:00", "13:00"],
};

function waLink(message: string) {
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`;
}

export function BookingExperience() {
  const [service, setService] = useState("alongamento");
  const [day, setDay] = useState(Object.keys(slots)[0]);
  const [time, setTime] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [goal, setGoal] = useState("");
  const [sent, setSent] = useState(false);
  const [quiz, setQuiz] = useState({ length: "", routine: "", priority: "" });
  const [quizDone, setQuizDone] = useState(false);

  const selected = services.find((item) => item.id === service) ?? services[0];
  const recommendation = useMemo(() => {
    if (quiz.length === "alongar") return "Alongamento natural";
    if (quiz.priority === "resistencia") return "Banho de gel";
    if (quiz.routine === "corrida") return "Esmaltação em gel";
    return "Manicure premium";
  }, [quiz]);

  function submitBooking(event: FormEvent) {
    event.preventDefault();
    if (!time || !name || !phone) return;
    const message = `Olá, Débora! Quero solicitar um horário no Nail&Design Studio.%0A%0AServiço: ${selected.name}%0AData: ${day}%0AHorário: ${time}%0ANome: ${name}%0ATelefone: ${phone}%0AObjetivo: ${goal || "não informado"}%0A%0ASe esse horário não estiver disponível, pode me sugerir o mais próximo?`;
    setSent(true);
    window.open(waLink(message.replaceAll("%0A", "\n")), "_blank", "noopener,noreferrer");
  }

  return (
    <main>
      <header className="topbar">
        <a className="brand" href="#inicio" aria-label="Nail and Design Studio, início"><span className="brand-mark">N&amp;D</span><span>Nail&amp;Design<small>studio · Jataí</small></span></a>
        <nav aria-label="Navegação principal"><a href="#servicos">Serviços</a><a href="#modelos">Modelos</a><a href="#portfolio">Portfólio</a><a href="#ferramentas">Descubra</a><a href="#duvidas">Dúvidas</a></nav>
        <a className="button button-small" href="#agendar">Agendar horário</a>
      </header>

      <section className="hero" id="inicio">
        <div className="hero-copy"><p className="eyebrow">Nail designer em Jataí · Atendimento com hora marcada</p><h1>Elegância que começa <em>nas pontas dos dedos.</em></h1><p className="lead">Unhas naturais, resistentes e impecáveis — cuidadas com técnica, calma e atenção à sua rotina.</p><div className="hero-actions"><a className="button" href="#agendar">Ver horários disponíveis</a><a className="text-link" href={waLink("Olá, Débora! Encontrei o Nail&Design Studio e gostaria de tirar uma dúvida.")} target="_blank" rel="noreferrer">Falar com a Débora ↗</a></div><div className="trust-row"><span><b>5,0</b> no Google</span><span><b>Hora marcada</b> sem correria</span><span><b>Jataí–GO</b> fácil acesso</span></div></div>
        <div className="hero-art" aria-label="Composição visual da marca Nail and Design"><div className="arch-card"><div className="nail nail-one"></div><div className="nail nail-two"></div><div className="nail nail-three"></div><p>Seu momento.<br/><strong>Seu estilo.</strong></p></div><span className="spark spark-one">✦</span><span className="spark spark-two">✦</span><div className="floating-note"><b>Acabamento natural</b><span>Beleza que combina com você</span></div></div>
      </section>

      <section className="marquee" aria-label="Diferenciais"><span>Acabamento fino</span><i>◆</i><span>Higiene & cuidado</span><i>◆</i><span>Pontualidade</span><i>◆</i><span>Experiência personalizada</span></section>

      <section className="section" id="servicos"><div className="section-head"><div><p className="eyebrow">Cuidados pensados para você</p><h2>Escolha como quer se sentir</h2></div><p>Não sabe qual técnica é ideal? Use o diagnóstico rápido abaixo ou fale com a Débora antes de reservar.</p></div><div className="service-grid">{services.map((item, index) => <article className="service-card" key={item.id}><span className="service-number">0{index + 1}</span><span className="tag">{item.tag}</span><h3>{item.name}</h3><p>{item.desc}</p><footer><span>≈ {item.time}</span><button onClick={() => { setService(item.id); document.querySelector("#agendar")?.scrollIntoView({ behavior: "smooth" }); }}>Escolher →</button></footer></article>)}</div></section>

      <section className="models-section" id="modelos"><div className="models-title"><p className="eyebrow">Catálogo de inspirações</p><h2>Modelos para encontrar o seu estilo</h2><p>Salve seus favoritos e mostre à Débora no atendimento. Formato, comprimento e cor são personalizados para valorizar suas mãos e sua rotina.</p></div><div className="models-grid">{nailModels.map((model, index) => <article className="model-card" key={model.name}><div className={`model-art ${model.tone}`} aria-label={`Inspiração ${model.name}`}><span className="sample-nail nail-a"></span><span className="sample-nail nail-b"></span><span className="sample-nail nail-c"></span><b>0{index + 1}</b></div><div className="model-copy"><span>{model.shape}</span><h3>{model.name}</h3><p>{model.note}</p><a href={waLink(`Olá, Débora! Gostei da inspiração “${model.name}” (${model.shape}) e quero saber se combina comigo.`)} target="_blank" rel="noreferrer">Quero este estilo →</a></div></article>)}</div><p className="models-note">As imagens desta seção são referências visuais de estilo. O resultado final depende da avaliação, técnica e características de cada unha.</p></section>

      <section className="portfolio-section" id="portfolio"><div className="portfolio-copy"><p className="eyebrow">Trabalhos reais</p><h2>Feito pela Débora, pensado para cada cliente</h2><p>Conheça o trabalho e os bastidores publicados pela própria Débora. As imagens abaixo são carregadas diretamente do perfil oficial no Instagram.</p><a className="button" href="https://www.instagram.com/deboraalima53/" target="_blank" rel="noreferrer">Ver portfólio completo ↗</a></div><div className="instagram-wall"><div className="instagram-frame"><iframe src="https://www.instagram.com/deboraalima53/embed" title="Perfil da Débora Lima no Instagram" loading="lazy" allow="encrypted-media" /></div><div className="instagram-frame reel"><iframe src="https://www.instagram.com/reel/DaA5UzIOITy/embed/captioned" title="Trabalho publicado por Débora Lima" loading="lazy" allow="encrypted-media" /></div></div></section>

      <section className="experience" id="experiencia"><div className="experience-visual"><div className="quote-card"><span>“</span><p>Unhas bem cuidadas não são detalhe. São parte de como você se apresenta ao mundo.</p></div></div><div className="experience-copy"><p className="eyebrow">A experiência Nail&amp;Design</p><h2>Seu horário é seu. E cada detalhe também.</h2><div className="steps"><div><b>01</b><p><strong>Escuta</strong><br/>Entendemos sua rotina, gosto e o que suas unhas precisam.</p></div><div><b>02</b><p><strong>Técnica personalizada</strong><br/>Formato, comprimento e acabamento escolhidos com você.</p></div><div><b>03</b><p><strong>Cuidado contínuo</strong><br/>Orientações e lembrete para manter o resultado bonito.</p></div></div></div></section>

      <section className="section tools" id="ferramentas"><div className="section-head"><div><p className="eyebrow">Ferramenta gratuita</p><h2>Qual cuidado combina com você?</h2></div><p>Responda três perguntas e receba uma sugestão inicial. A avaliação profissional acontece no atendimento.</p></div><div className="quiz-card">{!quizDone ? <><div className="question"><b>1. O que você deseja agora?</b><div className="choice-row">{[["alongar","Alongar"],["proteger","Proteger"],["cuidar","Cuidar"]].map(([v,l]) => <button className={quiz.length === v ? "active" : ""} onClick={() => setQuiz({...quiz, length:v})} key={v}>{l}</button>)}</div></div><div className="question"><b>2. Como é sua rotina?</b><div className="choice-row">{[["corrida","Bem corrida"],["equilibrada","Equilibrada"],["flexivel","Flexível"]].map(([v,l]) => <button className={quiz.routine === v ? "active" : ""} onClick={() => setQuiz({...quiz, routine:v})} key={v}>{l}</button>)}</div></div><div className="question"><b>3. O que mais importa?</b><div className="choice-row">{[["naturalidade","Naturalidade"],["resistencia","Resistência"],["brilho","Brilho duradouro"]].map(([v,l]) => <button className={quiz.priority === v ? "active" : ""} onClick={() => setQuiz({...quiz, priority:v})} key={v}>{l}</button>)}</div></div><button className="button" disabled={!quiz.length || !quiz.routine || !quiz.priority} onClick={() => setQuizDone(true)}>Ver minha sugestão</button></> : <div className="quiz-result"><span>✦</span><p>Sua sugestão inicial</p><h3>{recommendation}</h3><p>Esta opção equilibra seu objetivo e sua rotina. Confirme a indicação com a Débora antes do procedimento.</p><button className="button" onClick={() => { const found=services.find(s=>s.name===recommendation); if(found) setService(found.id); document.querySelector("#agendar")?.scrollIntoView({behavior:"smooth"}); }}>Solicitar horário</button><button className="reset" onClick={() => setQuizDone(false)}>Refazer teste</button></div>}</div></section>

      <section className="booking-section" id="agendar"><div className="booking-intro"><p className="eyebrow">Agendamento</p><h2>Reserve seu momento</h2><p>Escolha uma preferência de horário. A Débora confirmará a disponibilidade pelo WhatsApp.</p><div className="booking-benefits"><span>✓ Solicitação em menos de 2 minutos</span><span>✓ Confirmação pessoal no WhatsApp</span><span>✓ Sem pagamento nesta etapa</span></div></div><form className="booking-card" onSubmit={submitBooking}><label>1. Serviço<select value={service} onChange={(e) => setService(e.target.value)}>{services.map(s => <option value={s.id} key={s.id}>{s.name} · {s.time}</option>)}</select></label><label>2. Melhor dia<div className="day-row">{Object.keys(slots).map(d => <button type="button" className={day === d ? "active" : ""} onClick={() => {setDay(d);setTime("");}} key={d}>{d}</button>)}</div></label><label>3. Horário preferido<div className="time-row">{slots[day].map(t => <button type="button" className={time === t ? "active" : ""} onClick={() => setTime(t)} key={t}>{t}</button>)}</div></label><div className="form-grid"><label>Seu nome<input required value={name} onChange={e=>setName(e.target.value)} placeholder="Como podemos te chamar?"/></label><label>WhatsApp<input required value={phone} onChange={e=>setPhone(e.target.value)} placeholder="(64) 99999-9999" inputMode="tel"/></label></div><label>O que você deseja? <span>(opcional)</span><textarea value={goal} onChange={e=>setGoal(e.target.value)} placeholder="Ex.: unhas naturais, curtas e resistentes..."/></label><button className="button submit" disabled={!time || !name || !phone}>{sent ? "Solicitação aberta no WhatsApp ✓" : "Solicitar este horário no WhatsApp"}</button><small>Ao continuar, você envia a solicitação pelo WhatsApp. O horário só fica reservado após confirmação.</small></form></section>

      <section className="section care"><div><p className="eyebrow">Planejador de manutenção</p><h2>Cuide do resultado por mais tempo</h2><p>Após o procedimento, programe sua próxima manutenção conforme a orientação recebida. A maioria dos alongamentos exige acompanhamento periódico, mas o intervalo ideal varia por pessoa.</p></div><div className="care-card"><b>Checklist pós-atendimento</b><label><input type="checkbox"/> Evitar usar as unhas como ferramenta</label><label><input type="checkbox"/> Hidratar cutículas diariamente</label><label><input type="checkbox"/> Usar luvas com produtos de limpeza</label><label><input type="checkbox"/> Salvar lembrete de manutenção</label><a href={waLink("Olá, Débora! Quero programar minha próxima manutenção.")} target="_blank" rel="noreferrer">Programar pelo WhatsApp →</a></div></section>

      <section className="testimonials"><p className="eyebrow">Clientes Nail&amp;Design</p><h2>O cuidado que elas percebem</h2><div className="testimonial-grid"><blockquote><div>★★★★★</div><p>“Faço as unhas somente com a Amanda, ela arrasa demais.”</p><cite>— Avaliação publicada no Google</cite></blockquote><blockquote><div>★★★★★</div><p>“Adoro os serviços que vocês prestam.”</p><cite>— Avaliação publicada no Google</cite></blockquote><blockquote className="review-cta"><p>Já viveu sua experiência?</p><a href="https://www.google.com/search?q=Nail%26Design+Studio+Jata%C3%AD" target="_blank" rel="noreferrer">Avaliar no Google ↗</a></blockquote></div></section>

      <section className="section faq" id="duvidas"><div><p className="eyebrow">Antes de agendar</p><h2>Dúvidas frequentes</h2><p>Transparência para você escolher com tranquilidade.</p></div><div className="faq-list">{[
        ["Como sei qual técnica escolher?","Use o diagnóstico rápido desta página e conte seu objetivo à Débora. A indicação final considera sua unha natural, rotina e resultado desejado."],
        ["Quanto tempo dura o alongamento?","A durabilidade varia conforme crescimento, rotina e cuidados. A manutenção periódica preserva estrutura e acabamento."],
        ["O horário já fica confirmado ao preencher?","Não. Você envia uma preferência e recebe a confirmação pessoal pelo WhatsApp."],
        ["Quais formas de pagamento são aceitas?","Confirme as opções atuais pelo WhatsApp antes do atendimento."],
        ["Onde fica o studio?","Rua José de Carvalho, Setor Bastos, Jataí–GO. A localização completa é enviada na confirmação."],
      ].map(([q,a]) => <details key={q}><summary>{q}<span>＋</span></summary><p>{a}</p></details>)}</div></section>

      <section className="final-cta"><p className="eyebrow">Seu próximo horário começa aqui</p><h2>Unhas bonitas. Agenda organizada. Você mais confiante.</h2><a className="button light" href="#agendar">Quero reservar meu momento</a></section>

      <footer className="footer"><div className="brand"><span className="brand-mark">N&amp;D</span><span>Nail&amp;Design<small>studio · Jataí</small></span></div><div><b>Atendimento</b><span>Com hora marcada</span><span>Terça a sábado</span><span>Jataí–GO</span></div><div><b>Contato</b><a href={waLink("Olá, Débora! Vim pelo site.")} target="_blank" rel="noreferrer">WhatsApp: (64) 99953-3601</a><a href="https://www.instagram.com/deboraalima53/" target="_blank" rel="noreferrer">@deboraalima53</a></div><div><b>Informações</b><a href="#duvidas">Dúvidas frequentes</a><a href="#agendar">Política de agendamento</a><span>© 2026 Nail&amp;Design</span></div></footer>
      <a className="whatsapp-float" href={waLink("Olá, Débora! Vim pelo site e gostaria de agendar.")} target="_blank" rel="noreferrer" aria-label="Falar pelo WhatsApp">WhatsApp <span>↗</span></a>
    </main>
  );
}
