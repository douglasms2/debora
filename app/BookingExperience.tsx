"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

const WHATSAPP = "5564999533601";
const PIX_COPY_PASTE = "00020126970014br.gov.bcb.pix0136be8d3549-b15c-4c93-bb30-21c6446f3a6a0235pagamento da entrada de agendamento520400005303986540550.005802BR5925Debora Cristina Gouveia d6009Sao Paulo62290525REC6A5E00116EE3B4698817866304AFF6";

const services = [
  { id: "fibra", name: "Aplicação de fibra de vidro", time: "2h30–3h", price: 170, desc: "Alongamento personalizado com acabamento fino e natural.", tag: "Transformação" },
  { id: "fibra-decorada", name: "Fibra de vidro decorada", time: "2h30–3h", price: 190, desc: "Fibra, formato, esmaltação em gel e decoração personalizados em um só procedimento.", tag: "Premium" },
  { id: "manutencao", name: "Manutenção de alongamento", time: "1h30–2h", price: null, desc: "Equilíbrio, resistência e renovação do acabamento.", tag: "Recorrência" },
  { id: "blindagem-gel", name: "Blindagem + esmaltação em gel", time: "1h–1h30", price: 110, desc: "Feita na unha natural para proteção, brilho e praticidade.", tag: "Unha natural" },
  { id: "gel-alongamento", name: "Esmaltação em gel no alongamento", time: "45–60min", price: 50, desc: "Cor e brilho intenso aplicados sobre o alongamento.", tag: "Finalização" },
  { id: "banho", name: "Banho de gel", time: "1h30–2h", price: 120, desc: "Proteção e estrutura para unhas naturais que quebram com facilidade.", tag: "Proteção" },
];

const nailModels = [
  { name: "Nude clássico", shape: "Amendoada", tone: "nude", image: "/images/nude-classico-debora.jpeg", note: "Discreto, elegante e fácil de combinar." },
  { name: "Francesinha fina", shape: "Amendoada", tone: "french", image: "/images/francesinha-debora.jpeg", note: "Um clássico com acabamento delicado." },
  { name: "Vermelho clássico", shape: "Amendoada", tone: "wine", image: "/images/vermelho-classico-debora.jpeg", note: "Vermelho marcante com decoração delicada de cerejinhas." },
  { name: "Preto clássico", shape: "Amendoada curta", tone: "rose", image: "/images/preto-classico-debora.jpeg", note: "Intenso, elegante e sempre atual." },
  { name: "Minimalista", shape: "Amendoada", tone: "minimal", image: "/images/minimalista-debora-v2.jpeg", note: "Linhas sutis e personalidade sem excessos." },
  { name: "Brilho delicado", shape: "Oval curta", tone: "glow", image: "/images/brilho-delicado-debora.jpeg", note: "Luz suave para um resultado refinado." },
];

const FIXED_SLOTS = ["07:30", "14:30", "16:30"];

function availableDays() {
  const days: { iso: string; label: string }[] = [];
  const cursor = new Date();
  cursor.setHours(12, 0, 0, 0);
  while (days.length < 18) {
    if (cursor.getDay() !== 0) {
      days.push({
        iso: cursor.toISOString().slice(0, 10),
        label: new Intl.DateTimeFormat("pt-BR", { weekday: "short", day: "2-digit", month: "short" }).format(cursor),
      });
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}

function waLink(message: string) {
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`;
}

export function BookingExperience() {
  const days = useMemo(() => availableDays(), []);
  const [service, setService] = useState("fibra");
  const [day, setDay] = useState(days[0].iso);
  const [time, setTime] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [goal, setGoal] = useState("");
  const [receipt, setReceipt] = useState<File | null>(null);
  const [blockedSlots, setBlockedSlots] = useState<string[]>([]);
  const [bookingStatus, setBookingStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [bookingMessage, setBookingMessage] = useState("");
  const [pixCopied, setPixCopied] = useState(false);
  const [quiz, setQuiz] = useState({ length: "", routine: "", priority: "" });
  const [quizDone, setQuizDone] = useState(false);

  const selected = services.find((item) => item.id === service) ?? services[0];
  useEffect(() => {
    let active = true;
    fetch(`/api/slots?date=${day}`).then((response) => response.json()).then((data) => {
      if (active) setBlockedSlots(Array.isArray(data.blocked) ? data.blocked : []);
    }).catch(() => { if (active) setBlockedSlots([]); });
    return () => { active = false; };
  }, [day]);
  const recommendation = useMemo(() => {
    if (quiz.length === "alongar") return "Aplicação de fibra de vidro";
    if (quiz.priority === "resistencia") return "Banho de gel";
    if (quiz.routine === "corrida") return "Blindagem + esmaltação em gel";
    return "Blindagem + esmaltação em gel";
  }, [quiz]);

  async function submitBooking(event: FormEvent) {
    event.preventDefault();
    if (!time || !name || !phone || !receipt) return;
    setBookingStatus("sending");
    const form = new FormData();
    form.set("serviceId", selected.id);
    form.set("serviceName", selected.name);
    form.set("date", day);
    form.set("time", time);
    form.set("name", name);
    form.set("phone", phone);
    form.set("notes", goal);
    form.set("receipt", receipt);
    try {
      const response = await fetch("/api/bookings", { method: "POST", body: form });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Não foi possível concluir a reserva.");
      setBookingStatus("success");
      setBookingMessage(`Reserva ${result.id.slice(0, 8).toUpperCase()} recebida. A Débora fará a confirmação final.`);
      setBlockedSlots((current) => [...current, time]);
    } catch (error) {
      setBookingStatus("error");
      setBookingMessage(error instanceof Error ? error.message : "Não foi possível concluir a reserva.");
    }
  }

  async function copyPix() {
    try {
      await navigator.clipboard.writeText(PIX_COPY_PASTE);
      setPixCopied(true);
      window.setTimeout(() => setPixCopied(false), 2500);
    } catch {
      setBookingStatus("error");
      setBookingMessage("Não foi possível copiar automaticamente. Selecione e copie o código Pix abaixo.");
    }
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
        <div className="hero-art" aria-label="Trabalho realizado por Débora Lima"><div className="arch-card hero-photo"><img src="/images/hero-debora.jpeg" alt="Francesinha branca com decoração floral, trabalho realizado por Débora Lima" /><div className="hero-photo-shade"></div><p>Seu momento.<br/><strong>Seu estilo.</strong></p></div><span className="spark spark-one">✦</span><span className="spark spark-two">✦</span><div className="floating-note"><b>Acabamento natural</b><span>Beleza que combina com você</span></div></div>
      </section>

      <section className="marquee" aria-label="Diferenciais"><span>Acabamento fino</span><i>◆</i><span>Higiene & cuidado</span><i>◆</i><span>Pontualidade</span><i>◆</i><span>Experiência personalizada</span></section>

      <section className="section" id="servicos"><div className="section-head"><div><p className="eyebrow">Cuidados pensados para você</p><h2>Escolha como quer se sentir</h2></div><p>Serviços exclusivos da Débora. Manicure, pedicure e spa dos pés não fazem parte deste agendamento.</p></div><div className="service-grid">{services.map((item, index) => <article className="service-card" key={item.id}><span className="service-number">0{index + 1}</span><span className="tag">{item.tag}</span><h3>{item.name}</h3><p>{item.desc}</p><footer><span>{item.price ? `R$ ${item.price},00 · ` : "Valor sob consulta · "}≈ {item.time}</span><button onClick={() => { setService(item.id); document.querySelector("#agendar")?.scrollIntoView({ behavior: "smooth" }); }}>Escolher →</button></footer></article>)}</div></section>

      <section className="gel-guide"><div><p className="eyebrow">Entenda antes de escolher</p><h2>Esmaltação em gel: duas aplicações diferentes</h2><p>A esmaltação em gel pode ser usada como finalização do alongamento ou combinada com blindagem na unha natural. A Débora avalia qual opção faz sentido para o resultado desejado.</p></div><div className="gel-options"><article><span>Sobre alongamento</span><h3>Esmaltação em gel</h3><b>R$ 50,00</b><p>Aplicada sobre o alongamento já estruturado para entregar cor uniforme e brilho intenso.</p></article><article><span>Na unha natural</span><h3>Blindagem + esmaltação</h3><b>R$ 110,00</b><p>Camada de proteção combinada com a esmaltação em gel para unhas naturais.</p></article></div><ul><li>Durabilidade média de 20 a 25 dias</li><li>Sai seca, sem risco de borrar</li><li>Brilho intenso e acabamento pronto</li><li>Intervalo varia conforme crescimento e rotina</li></ul></section>

      <section className="models-section" id="modelos"><div className="models-title"><p className="eyebrow">Catálogo de inspirações</p><h2>Modelos para encontrar o seu estilo</h2><p>Salve seus favoritos e mostre à Débora no atendimento. Formato, comprimento e cor são personalizados para valorizar suas mãos e sua rotina.</p></div><div className="models-grid">{nailModels.map((model, index) => <article className="model-card" key={model.name}><div className={`model-art ${model.tone}${model.image ? " has-photo" : ""}`} aria-label={`Inspiração ${model.name}`}>{model.image ? <img src={model.image} alt={`${model.name}, trabalho realizado por Débora Lima`} loading="lazy" /> : <><span className="sample-nail nail-a"></span><span className="sample-nail nail-b"></span><span className="sample-nail nail-c"></span></>}<b>0{index + 1}</b></div><div className="model-copy"><span>{model.shape}</span><h3>{model.name}</h3><p>{model.note}</p><a href="#agendar" onClick={() => setGoal(`Tenho interesse no estilo “${model.name}” (${model.shape}).`)}>Quero este estilo →</a></div></article>)}</div><p className="models-note">As imagens desta seção são referências visuais de estilo. O resultado final depende da avaliação, técnica e características de cada unha.</p></section>

      <section className="portfolio-section" id="portfolio"><div className="portfolio-copy"><p className="eyebrow">Trabalhos reais</p><h2>Feito pela Débora, pensado para cada cliente</h2><p>Conheça o trabalho e os bastidores publicados pela própria Débora. As imagens abaixo são carregadas diretamente do perfil oficial no Instagram.</p><a className="button" href="https://www.instagram.com/deboraalima53/" target="_blank" rel="noreferrer">Ver portfólio completo ↗</a></div><div className="instagram-wall"><div className="instagram-frame"><iframe src="https://www.instagram.com/deboraalima53/embed" title="Perfil da Débora Lima no Instagram" loading="lazy" allow="encrypted-media" /></div><div className="instagram-frame reel"><iframe src="https://www.instagram.com/reel/DaA5UzIOITy/embed/captioned" title="Trabalho publicado por Débora Lima" loading="lazy" allow="encrypted-media" /></div></div></section>

      <section className="experience" id="experiencia"><div className="experience-visual"><div className="quote-card"><span>“</span><p>Unhas bem cuidadas não são detalhe. São parte de como você se apresenta ao mundo.</p></div></div><div className="experience-copy"><p className="eyebrow">A experiência Nail&amp;Design</p><h2>Seu horário é seu. E cada detalhe também.</h2><div className="steps"><div><b>01</b><p><strong>Escuta</strong><br/>Entendemos sua rotina, gosto e o que suas unhas precisam.</p></div><div><b>02</b><p><strong>Técnica personalizada</strong><br/>Formato, comprimento e acabamento escolhidos com você.</p></div><div><b>03</b><p><strong>Cuidado contínuo</strong><br/>Orientações e lembrete para manter o resultado bonito.</p></div></div></div></section>

      <section className="section tools" id="ferramentas"><div className="section-head"><div><p className="eyebrow">Ferramenta gratuita</p><h2>Qual cuidado combina com você?</h2></div><p>Responda três perguntas e receba uma sugestão inicial. A avaliação profissional acontece no atendimento.</p></div><div className="quiz-card">{!quizDone ? <><div className="question"><b>1. O que você deseja agora?</b><div className="choice-row">{[["alongar","Alongar"],["proteger","Proteger"],["cuidar","Cuidar"]].map(([v,l]) => <button className={quiz.length === v ? "active" : ""} onClick={() => setQuiz({...quiz, length:v})} key={v}>{l}</button>)}</div></div><div className="question"><b>2. Como é sua rotina?</b><div className="choice-row">{[["corrida","Bem corrida"],["equilibrada","Equilibrada"],["flexivel","Flexível"]].map(([v,l]) => <button className={quiz.routine === v ? "active" : ""} onClick={() => setQuiz({...quiz, routine:v})} key={v}>{l}</button>)}</div></div><div className="question"><b>3. O que mais importa?</b><div className="choice-row">{[["naturalidade","Naturalidade"],["resistencia","Resistência"],["brilho","Brilho duradouro"]].map(([v,l]) => <button className={quiz.priority === v ? "active" : ""} onClick={() => setQuiz({...quiz, priority:v})} key={v}>{l}</button>)}</div></div><button className="button" disabled={!quiz.length || !quiz.routine || !quiz.priority} onClick={() => setQuizDone(true)}>Ver minha sugestão</button></> : <div className="quiz-result"><span>✦</span><p>Sua sugestão inicial</p><h3>{recommendation}</h3><p>Esta opção equilibra seu objetivo e sua rotina. Confirme a indicação com a Débora antes do procedimento.</p><button className="button" onClick={() => { const found=services.find(s=>s.name===recommendation); if(found) setService(found.id); document.querySelector("#agendar")?.scrollIntoView({behavior:"smooth"}); }}>Solicitar horário</button><button className="reset" onClick={() => setQuizDone(false)}>Refazer teste</button></div>}</div></section>

      <section className="booking-section" id="agendar"><div className="booking-intro"><p className="eyebrow">Reserva online</p><h2>Escolha e reserve seu horário</h2><p>Atendimento de segunda a sábado, em três horários fixos. A reserva entra como pendente até a confirmação da Débora.</p><div className="booking-benefits"><span>✓ Sinal de R$ 50 descontado do valor final</span><span>✓ Horário bloqueado após o envio</span><span>✓ Cancelamento ou remarcação com 5 dias de antecedência</span><span>✓ Sinal não reembolsável em caso de desistência</span></div><a className="agenda-link" href="/agenda">Abrir agenda da Débora →</a></div>{bookingStatus === "success" ? <div className="booking-card booking-success"><span>✓</span><h3>Solicitação recebida</h3><p>{bookingMessage}</p><p>Você receberá a confirmação da Débora. O sinal será descontado do valor final do serviço.</p><a className="button" href={waLink(`Olá, Débora! Enviei uma solicitação para ${day}, às ${time}. Meu nome é ${name}.`)} target="_blank" rel="noreferrer">Avisar pelo WhatsApp</a></div> : <form className="booking-card" onSubmit={submitBooking}><label>1. Serviço<select value={service} onChange={(e) => setService(e.target.value)}>{services.map(s => <option value={s.id} key={s.id}>{s.name} · {s.price ? `R$ ${s.price},00` : "sob consulta"}</option>)}</select></label><label>2. Data<div className="day-row">{days.map(d => <button type="button" className={day === d.iso ? "active" : ""} onClick={() => {setDay(d.iso);setTime("");}} key={d.iso}>{d.label}</button>)}</div></label><label>3. Horário<div className="time-row">{FIXED_SLOTS.map(t => <button type="button" disabled={blockedSlots.includes(t)} className={time === t ? "active" : ""} onClick={() => setTime(t)} key={t}>{blockedSlots.includes(t) ? `${t} · ocupado` : t}</button>)}</div></label><div className="form-grid"><label>Seu nome<input required value={name} onChange={e=>setName(e.target.value)} placeholder="Como podemos te chamar?"/></label><label>WhatsApp<input required value={phone} onChange={e=>setPhone(e.target.value)} placeholder="(64) 99999-9999" inputMode="tel"/></label></div><label>Observações <span>(opcional)</span><textarea value={goal} onChange={e=>setGoal(e.target.value)} placeholder="Formato, comprimento ou resultado desejado..."/></label><div className="payment-box"><span>Pagamento do sinal</span><strong>R$ 50,00</strong><p>Copie o código abaixo, abra o aplicativo do seu banco e escolha a opção <b>Pix copia e cola</b>.</p><textarea className="pix-code" value={PIX_COPY_PASTE} readOnly aria-label="Código Pix copia e cola de cinquenta reais" onFocus={(event) => event.currentTarget.select()} /><button className="pix-copy" type="button" onClick={copyPix}>{pixCopied ? "✓ Código Pix copiado" : "Copiar código Pix de R$ 50"}</button><p>O comprovante anexado fica aguardando a conferência da Débora.</p><p><b>Importante:</b> o sinal será descontado do valor final, mas não será devolvido em caso de cancelamento ou desistência.</p></div><label>Comprovante do Pix<input required type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={e=>setReceipt(e.target.files?.[0] ?? null)}/></label>{bookingStatus === "error" && <p className="form-error">{bookingMessage}</p>}<label className="policy-check"><input required type="checkbox"/> Li e concordo: cancelamentos ou remarcações devem ser solicitados com no mínimo 5 dias de antecedência, e o sinal não é reembolsável em caso de cancelamento ou desistência.</label><button className="button submit" disabled={!time || !name || !phone || !receipt || bookingStatus === "sending"}>{bookingStatus === "sending" ? "Enviando reserva..." : "Enviar reserva para confirmação"}</button><small>O horário fica pendente até a confirmação da Débora. Ao confirmar no painel, o evento será preparado para inclusão no Google Agenda.</small></form>}</section>

      <section className="section care"><div><p className="eyebrow">Planejador de manutenção</p><h2>Cuide do resultado por mais tempo</h2><p>Após o procedimento, programe sua próxima manutenção conforme a orientação recebida. A maioria dos alongamentos exige acompanhamento periódico, mas o intervalo ideal varia por pessoa.</p></div><div className="care-card"><b>Checklist pós-atendimento</b><label><input type="checkbox"/> Evitar usar as unhas como ferramenta</label><label><input type="checkbox"/> Hidratar cutículas diariamente</label><label><input type="checkbox"/> Usar luvas com produtos de limpeza</label><label><input type="checkbox"/> Salvar lembrete de manutenção</label><a href={waLink("Olá, Débora! Quero programar minha próxima manutenção.")} target="_blank" rel="noreferrer">Programar pelo WhatsApp →</a></div></section>

      <section className="testimonials"><p className="eyebrow">Clientes Nail&amp;Design</p><h2>O cuidado que elas percebem</h2><div className="testimonial-grid"><blockquote><div>★★★★★</div><p>“Adoro os serviços que vocês prestam.”</p><cite>— Avaliação publicada no Google</cite></blockquote><blockquote><div>★★★★★</div><p>Atendimento com horário marcado, cuidado e acabamento pensado para cada cliente.</p><cite>— Proposta Nail&amp;Design</cite></blockquote><blockquote className="review-cta"><p>Já viveu sua experiência?</p><a href="https://www.google.com/search?q=Nail%26Design+Studio+Jata%C3%AD" target="_blank" rel="noreferrer">Avaliar no Google ↗</a></blockquote></div></section>

      <section className="section faq" id="duvidas"><div><p className="eyebrow">Antes de agendar</p><h2>Dúvidas frequentes</h2><p>Transparência para você escolher com tranquilidade.</p></div><div className="faq-list">{[
        ["Como sei qual técnica escolher?","Use o diagnóstico rápido desta página e conte seu objetivo à Débora. A indicação final considera sua unha natural, rotina e resultado desejado."],
        ["Quanto tempo dura o alongamento?","A durabilidade varia conforme crescimento, rotina e cuidados. A manutenção periódica preserva estrutura e acabamento."],
        ["O horário já fica confirmado ao preencher?","A reserva bloqueia o horário e fica aguardando a conferência do comprovante. Depois, Débora confirma o atendimento no painel."],
        ["Como funciona o sinal?","O sinal é de R$ 50,00. Copie o código Pix exibido no agendamento, pague no aplicativo do seu banco e anexe o comprovante. O sinal será descontado do valor final e não é reembolsável em caso de cancelamento ou desistência."],
        ["Posso cancelar ou remarcar?","Sim. O pedido deve ser feito com pelo menos 5 dias de antecedência do atendimento. O valor do sinal não é devolvido em caso de cancelamento ou desistência."],
        ["Onde fica o studio?","Rua José de Carvalho, Setor Bastos, Jataí–GO. A localização completa é enviada na confirmação."],
      ].map(([q,a]) => <details key={q}><summary>{q}<span>＋</span></summary><p>{a}</p></details>)}</div></section>

      <section className="final-cta"><p className="eyebrow">Seu próximo horário começa aqui</p><h2>Unhas bonitas. Agenda organizada. Você mais confiante.</h2><a className="button light" href="#agendar">Quero reservar meu momento</a></section>

      <footer className="footer"><div className="brand"><span className="brand-mark">N&amp;D</span><span>Nail&amp;Design<small>studio · Jataí</small></span></div><div><b>Atendimento</b><span>Com hora marcada</span><span>Segunda a sábado</span><span>07:30 · 14:30 · 16:30</span><span>Jataí–GO</span></div><div><b>Contato</b><a href={waLink("Olá, Débora! Vim pelo site.")} target="_blank" rel="noreferrer">WhatsApp: (64) 99953-3601</a><a href="https://www.instagram.com/deboraalima53/" target="_blank" rel="noreferrer">@deboraalima53</a></div><div><b>Informações</b><a href="#duvidas">Dúvidas frequentes</a><a href="#agendar">Política de agendamento</a><span>© 2026 Nail&amp;Design</span></div></footer>
      <a className="whatsapp-float" href={waLink("Olá, Débora! Vim pelo site e gostaria de agendar.")} target="_blank" rel="noreferrer" aria-label="Falar pelo WhatsApp">WhatsApp <span>↗</span></a>
    </main>
  );
}
