/* =====================================================================
   MODELO: cardápio digital com pedido pelo WhatsApp
   Não precisa mexer aqui pra fazer um cliente novo: tudo vem do dados.js.
   ===================================================================== */
(function () {
  "use strict";
  const D = DADOS; // vem do dados.js
  const $ = (s, el) => (el || document).querySelector(s);
  const esc = (s) =>
    String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  const reais = (v) => fmt.format(v).replace(/\s/g, "\u00a0"); // espaço que não quebra linha
  const DIAS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
  const CHAVE = "pedido:" + D.nome;

  /* ---------- Tema ---------- */
  const raiz = document.documentElement.style;
  const t = D.tema || {};
  if (t.primaria) raiz.setProperty("--primaria", t.primaria);
  if (t.primariaEscura) raiz.setProperty("--primaria-escura", t.primariaEscura);
  if (t.destaque) raiz.setProperty("--destaque", t.destaque);
  if (t.texto) raiz.setProperty("--texto", t.texto);
  if (t.fundo) raiz.setProperty("--fundo", t.fundo);

  /* ---------- Itens: dar um id e achar preço ---------- */
  const ITENS = {};
  D.categorias.forEach((cat, ci) => {
    cat.id = "cat-" + ci;
    cat.itens.forEach((it, ii) => {
      it.id = ci + "-" + ii;
      it.categoria = cat;
      ITENS[it.id] = it;
    });
  });
  const disponivel = (it) => !it.indisponivel && (it.preco != null || (it.tamanhos && it.tamanhos.length));
  const precoBase = (it) => (it.tamanhos ? Math.min(...it.tamanhos.map((x) => x.preco)) : it.preco);
  const listaAdicionais = (it) => {
    const ref = it.adicionais || it.categoria.adicionais;
    if (!ref) return [];
    if (Array.isArray(ref)) return ref;
    return (D.adicionais && D.adicionais[ref]) || [];
  };
  const temOpcoes = (it) => (it.tamanhos && it.tamanhos.length > 1) || listaAdicionais(it).length || (it.tirar && it.tirar.length);
  const textoPreco = (it) =>
    it.tamanhos && it.tamanhos.length > 1 ? "<small>a partir de</small> " + reais(precoBase(it)) : reais(precoBase(it));

  /* ---------- Horário ---------- */
  const minutos = (hhmm) => {
    const [h, m] = hhmm.split(":").map(Number);
    return h * 60 + m;
  };
  const hora = (hhmm) => {
    const [h, m] = hhmm.split(":");
    return Number(h) + "h" + (m !== "00" ? m : "");
  };
  function agora() {
    const partes = new Intl.DateTimeFormat("en-US", {
      timeZone: D.fuso || "America/Porto_Velho",
      weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    }).formatToParts(new Date());
    const p = Object.fromEntries(partes.map((x) => [x.type, x.value]));
    const dia = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday);
    return { dia, min: (Number(p.hour) % 24) * 60 + Number(p.minute) };
  }
  function status() {
    const { dia, min } = agora();
    const H = D.horario || {};
    const hoje = H[dia] || [];
    const ontem = H[(dia + 6) % 7] || [];
    for (const [ini, fim] of hoje) {
      const a = minutos(ini), b = minutos(fim);
      if (b > a ? min >= a && min < b : min >= a) return { aberto: true, texto: "fecha às " + hora(fim) };
    }
    for (const [ini, fim] of ontem) {
      if (minutos(fim) <= minutos(ini) && min < minutos(fim)) return { aberto: true, texto: "fecha às " + hora(fim) };
    }
    const proximoHoje = hoje.find(([ini]) => minutos(ini) > min);
    if (proximoHoje) return { aberto: false, texto: "abre hoje às " + hora(proximoHoje[0]) };
    for (let i = 1; i <= 7; i++) {
      const d = (dia + i) % 7;
      if ((H[d] || []).length) {
        const quando = i === 1 ? "amanhã" : DIAS[d].toLowerCase();
        return { aberto: false, texto: "abre " + quando + " às " + hora(H[d][0][0]) };
      }
    }
    return { aberto: false, texto: "" };
  }
  function mostrarSelo() {
    const s = status();
    const el = $("#selo");
    el.className = "selo " + (s.aberto ? "aberto" : "fechado");
    el.innerHTML = (s.aberto ? "Aberto agora" : "Fechado agora") + (s.texto ? " <small>· " + esc(s.texto) + "</small>" : "");
    return s;
  }

  /* ---------- Topo e informações ---------- */
  if (D.demonstracao) $("#faixa-demo").hidden = false;
  const logo = $("#logo");
  if (D.logo) { logo.src = D.logo; logo.alt = "Logo " + D.nome; } else logo.remove();
  $("#nome").textContent = D.nome;
  $("#slogan").textContent = D.slogan || "";
  mostrarSelo();
  setInterval(mostrarSelo, 60000);

  const linkWhats = "https://wa.me/" + D.whatsapp;
  $("#como-chegar").href = D.endereco.mapa;
  $("#whats-flutuante").href = linkWhats + "?text=" + encodeURIComponent("Olá! Vim pelo site do " + D.nome + ".");

  $("#info-entrega").innerHTML = esc(D.entrega.texto).replace(/R\$ /g, "R$&nbsp;") + "<br>" + esc(D.entrega.retirada || "");
  $("#info-pagamento").innerHTML = D.pagamentos.map((p) => "<li>" + esc(p) + "</li>").join("");

  const hojeDia = agora().dia;
  $("#info-horario").innerHTML = [1, 2, 3, 4, 5, 6, 0]
    .map((d) => {
      const turnos = (D.horario[d] || []).map(([a, b]) => hora(a) + " às " + hora(b)).join(" e ");
      return '<tr class="' + (d === hojeDia ? "hoje" : "") + '"><td>' + DIAS[d] + (d === hojeDia ? " (hoje)" : "") + "</td><td>" + (turnos || "Fechado") + "</td></tr>";
    })
    .join("");

  const e = D.endereco;
  $("#info-endereco").innerHTML = esc(e.rua) + " - " + esc(e.bairro) + "<br>" + esc(e.cidade) + " - " + esc(e.uf);
  let contatos =
    '<a class="botao botao-claro" href="' + esc(e.mapa) + '" target="_blank" rel="noopener">📍 Abrir no Google Maps</a>' +
    '<a class="botao botao-whats" href="' + linkWhats + '" target="_blank" rel="noopener">WhatsApp ' + esc(D.whatsappTexto || "") + "</a>";
  if (D.instagram) contatos += '<a class="botao botao-claro" href="https://instagram.com/' + esc(D.instagram) + '" target="_blank" rel="noopener">Instagram @' + esc(D.instagram) + "</a>";
  $("#contatos").innerHTML = contatos;
  $("#rodape-texto").textContent = D.nome + " · " + e.cidade + " - " + e.uf;

  /* ---------- Cardápio ---------- */
  const cats = D.categorias.filter((c) => c.itens.some(disponivel));
  $("#abas").innerHTML = cats.map((c) => '<a href="#' + c.id + '">' + esc(c.nome) + "</a>").join("");
  $("#cardapio").innerHTML = cats
    .map(
      (c) =>
        '<div class="categoria" id="' + c.id + '"><h2 class="titulo-secao">' + (c.icone ? c.icone + " " : "") + esc(c.nome) + "</h2>" +
        (c.nota ? '<p class="categoria-nota">' + esc(c.nota) + "</p>" : "") +
        '<ul class="itens">' +
        c.itens.filter(disponivel).map((it) =>
          '<li class="item" data-id="' + it.id + '"><div class="item-texto"><h3 class="item-nome">' + esc(it.nome) + "</h3>" +
          (it.descricao ? '<p class="item-desc">' + esc(it.descricao) + "</p>" : "") +
          '<p class="item-preco">' + textoPreco(it) + '<span class="item-conta"></span></p></div>' +
          '<button class="item-add" type="button" data-add="' + it.id + '" aria-label="Adicionar ' + esc(it.nome) + '">Adicionar</button></li>'
        ).join("") +
        "</ul></div>"
    )
    .join("");

  /* Destaques */
  const destaques = (D.destaques || []).map((n) => Object.values(ITENS).find((it) => it.nome === n && disponivel(it))).filter(Boolean);
  if (destaques.length) {
    $("#destaques-secao").hidden = false;
    $("#destaques-titulo").textContent = D.destaquesTitulo || "Campeões de vendas";
    $("#destaques").innerHTML = destaques
      .map(
        (it) =>
          '<article class="destaque"><span class="destaque-icone" aria-hidden="true">' + (it.categoria.icone || "⭐") + "</span>" +
          "<h3>" + esc(it.nome) + "</h3><p>" + esc(it.descricao || it.categoria.nota || "") + "</p>" +
          '<div class="destaque-rodape"><span class="destaque-preco">' + textoPreco(it) + "</span>" +
          '<button class="botao" type="button" data-add="' + it.id + '">Adicionar</button></div></article>'
      )
      .join("");
  }

  /* Aba ativa conforme a rolagem */
  const abas = $("#abas");
  if ("IntersectionObserver" in window) {
    const obs = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((en) => {
          if (!en.isIntersecting) return;
          abas.querySelectorAll("a").forEach((a) => {
            const ativa = a.getAttribute("href") === "#" + en.target.id;
            a.classList.toggle("ativa", ativa);
            if (ativa) abas.scrollTo({ left: a.offsetLeft - 16, behavior: "smooth" });
          });
        });
      },
      { rootMargin: "-30% 0px -65% 0px" }
    );
    cats.forEach((c) => obs.observe(document.getElementById(c.id)));
  }

  /* ---------- Carrinho ---------- */
  let carrinho = [];
  try { carrinho = JSON.parse(localStorage.getItem(CHAVE)) || []; } catch (_) { carrinho = []; }
  carrinho = carrinho.filter((l) => ITENS[l.id] && disponivel(ITENS[l.id]));
  const salvar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(carrinho)); } catch (_) {} };
  const subtotal = () => carrinho.reduce((s, l) => s + l.unit * l.qtd, 0);
  const qtdTotal = () => carrinho.reduce((s, l) => s + l.qtd, 0);
  const assinatura = (l) => [l.id, l.tamanho, l.adicionais.map((a) => a.nome).join("|"), l.tirar.join("|"), l.obs].join("#");

  function adicionar(linha) {
    const igual = carrinho.find((l) => assinatura(l) === assinatura(linha));
    if (igual) igual.qtd += linha.qtd;
    else carrinho.push(linha);
    salvar();
    atualizar(true);
  }

  function atualizar(pulo) {
    const q = qtdTotal();
    const barra = $("#barra-carrinho");
    barra.hidden = q === 0;
    document.body.classList.toggle("com-carrinho", q > 0);
    $("#barra-qtd").textContent = q;
    $("#barra-total").textContent = reais(subtotal());
    if (pulo) { barra.classList.remove("pulo"); void barra.offsetWidth; barra.classList.add("pulo"); }
    document.querySelectorAll(".item").forEach((li) => {
      const n = carrinho.filter((l) => l.id === li.dataset.id).reduce((s, l) => s + l.qtd, 0);
      li.classList.toggle("tem", n > 0);
      li.querySelector(".item-conta").textContent = n ? " · " + n + " no pedido" : "";
    });
    if ($("#janela-carrinho").open) desenharCarrinho();
  }

  /* ---------- Janela do item ---------- */
  const jItem = $("#janela-item");
  let itemAtual = null;
  let qtdItem = 1;

  function abrir(j) {
    if (typeof j.showModal === "function") j.showModal();
    else j.setAttribute("open", "");
    document.body.classList.add("travado");
  }
  function fechar(j) {
    if (typeof j.close === "function") j.close();
    else j.removeAttribute("open");
  }
  document.querySelectorAll("dialog").forEach((j) => {
    j.addEventListener("close", () => document.body.classList.remove("travado"));
    j.addEventListener("click", (ev) => { if (ev.target === j) fechar(j); });
    j.querySelectorAll("[data-fechar]").forEach((b) => b.addEventListener("click", () => fechar(j)));
  });

  function precoItemAtual() {
    const it = itemAtual;
    let p = it.preco || 0;
    const tam = jItem.querySelector('input[name="tamanho"]:checked');
    if (tam) p = it.tamanhos[Number(tam.value)].preco;
    const ads = listaAdicionais(it);
    jItem.querySelectorAll('input[name="adicional"]:checked').forEach((c) => (p += ads[Number(c.value)].preco));
    return p;
  }
  function atualizarBotaoItem() {
    $("#item-qtd").textContent = qtdItem;
    $("#item-confirmar").textContent = "Adicionar · " + reais(precoItemAtual() * qtdItem);
  }

  function abrirItem(id) {
    const it = ITENS[id];
    if (!it) return;
    if (!temOpcoes(it)) {
      const tam = it.tamanhos && it.tamanhos[0];
      adicionar({ id, nome: it.nome, tamanho: tam ? tam.nome : "", adicionais: [], tirar: [], obs: "", qtd: 1, unit: tam ? tam.preco : it.preco });
      return;
    }
    itemAtual = it;
    qtdItem = 1;
    $("#item-nome").textContent = it.nome;
    $("#item-descricao").textContent = it.descricao || "";
    $("#item-obs").value = "";
    let html = "";
    if (it.tamanhos && it.tamanhos.length > 1) {
      html += '<fieldset class="grupo"><legend>Escolha o tamanho</legend>' +
        it.tamanhos.map((tm, i) =>
          '<label class="opcao"><input type="radio" name="tamanho" value="' + i + '"' + (i === 0 ? " checked" : "") + "><span>" + esc(tm.nome) + "</span><b>" + reais(tm.preco) + "</b></label>"
        ).join("") + "</fieldset>";
    }
    const ads = listaAdicionais(it);
    if (ads.length) {
      html += '<fieldset class="grupo"><legend>Adicionais <small>(opcional)</small></legend>' +
        ads.map((a, i) =>
          '<label class="opcao"><input type="checkbox" name="adicional" value="' + i + '"><span>' + esc(a.nome) + "</span><b>+ " + reais(a.preco) + "</b></label>"
        ).join("") + "</fieldset>";
    }
    if (it.tirar && it.tirar.length) {
      html += '<fieldset class="grupo"><legend>Quer tirar alguma coisa? <small>(toque pra tirar)</small></legend><div class="tirar">' +
        it.tirar.map((x, i) => '<label><input type="checkbox" name="tirar" value="' + i + '"> sem ' + esc(x) + "</label>").join("") +
        "</div></fieldset>";
    }
    $("#item-opcoes").innerHTML = html;
    atualizarBotaoItem();
    abrir(jItem);
  }

  jItem.addEventListener("change", atualizarBotaoItem);
  $("#item-menos").addEventListener("click", () => { if (qtdItem > 1) { qtdItem--; atualizarBotaoItem(); } });
  $("#item-mais").addEventListener("click", () => { if (qtdItem < 50) { qtdItem++; atualizarBotaoItem(); } });
  $("#form-item").addEventListener("submit", (ev) => {
    ev.preventDefault();
    const it = itemAtual;
    const tam = jItem.querySelector('input[name="tamanho"]:checked');
    const ads = listaAdicionais(it);
    adicionar({
      id: it.id,
      nome: it.nome,
      tamanho: tam ? it.tamanhos[Number(tam.value)].nome : it.tamanhos && it.tamanhos.length === 1 ? it.tamanhos[0].nome : "",
      adicionais: [...jItem.querySelectorAll('input[name="adicional"]:checked')].map((c) => ads[Number(c.value)]),
      tirar: [...jItem.querySelectorAll('input[name="tirar"]:checked')].map((c) => it.tirar[Number(c.value)]),
      obs: $("#item-obs").value.trim(),
      qtd: qtdItem,
      unit: precoItemAtual(),
    });
    fechar(jItem);
  });

  document.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-add]");
    if (b) abrirItem(b.dataset.add);
  });

  /* ---------- Janela do carrinho ---------- */
  const jCar = $("#janela-carrinho");
  const form = $("#form-pedido");

  $("#escolha-pagamento").innerHTML = D.pagamentos
    .map((p, i) => '<label><input type="radio" name="pagamento" value="' + esc(p) + '"' + (i === 0 ? " checked" : "") + "> <span>" + esc(p) + "</span></label>")
    .join("");

  const modo = () => form.elements.modo.value;
  const taxa = () => (modo() === "entrega" ? D.entrega.taxa || 0 : 0);
  const detalhes = (l) => {
    const d = [];
    if (l.tamanho) d.push(l.tamanho);
    l.adicionais.forEach((a) => d.push("+ " + a.nome));
    if (l.tirar.length) d.push("sem " + l.tirar.join(", sem "));
    if (l.obs) d.push("obs.: " + l.obs);
    return d;
  };

  function desenharCarrinho() {
    const lista = $("#carrinho-lista");
    if (!carrinho.length) {
      lista.innerHTML = '<li class="carrinho-vazio">Seu pedido está vazio.</li>';
    } else {
      lista.innerHTML = carrinho
        .map((l, i) =>
          '<li><div class="ci-texto"><p class="ci-nome">' + esc(l.nome) + "</p>" +
          (detalhes(l).length ? '<p class="ci-det">' + esc(detalhes(l).join(" · ")) + "</p>" : "") +
          '<p class="ci-preco">' + reais(l.unit * l.qtd) + "</p></div>" +
          '<div class="contador"><button type="button" data-menos="' + i + '" aria-label="Diminuir">−</button><output>' + l.qtd +
          '</output><button type="button" data-mais="' + i + '" aria-label="Aumentar">+</button></div></li>'
        )
        .join("");
    }
    $("#campos-endereco").hidden = modo() !== "entrega";
    $("#campo-endereco").required = modo() === "entrega";
    $("#linha-taxa").hidden = modo() !== "entrega";
    $("#campo-troco").hidden = !/dinheiro/i.test(form.elements.pagamento.value);
    $("#resumo-subtotal").textContent = reais(subtotal());
    $("#resumo-taxa").textContent = reais(taxa());
    $("#resumo-total").textContent = reais(subtotal() + taxa());
    $("#enviar-pedido").disabled = !carrinho.length;
  }

  $("#carrinho-lista").addEventListener("click", (ev) => {
    const menos = ev.target.closest("[data-menos]");
    const mais = ev.target.closest("[data-mais]");
    if (menos) {
      const i = Number(menos.dataset.menos);
      carrinho[i].qtd--;
      if (carrinho[i].qtd <= 0) carrinho.splice(i, 1);
    } else if (mais) {
      carrinho[Number(mais.dataset.mais)].qtd++;
    } else return;
    salvar();
    atualizar();
  });
  form.addEventListener("change", desenharCarrinho);
  form.addEventListener("input", (ev) => ev.target.classList.remove("invalido"));

  $("#barra-carrinho").addEventListener("click", () => {
    const s = status();
    const aviso = $("#aviso-fechado");
    aviso.hidden = s.aberto;
    aviso.textContent = "Estamos fechados agora" + (s.texto ? " (" + s.texto + ")" : "") + ". Pode mandar o pedido, a gente responde assim que abrir.";
    $("#erro-pedido").hidden = true;
    desenharCarrinho();
    abrir(jCar);
  });

  function lerValor(txt) {
    const n = Number(String(txt).replace(/[^\d,\.]/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", "."));
    return isFinite(n) && n > 0 ? n : 0;
  }

  function montarMensagem() {
    const f = form.elements;
    const linhas = [];
    linhas.push("*Pedido pelo site: " + D.nome + "*");
    if (D.demonstracao) linhas.push("_(teste do site de demonstração)_");
    linhas.push("");
    carrinho.forEach((l) => {
      linhas.push("*" + l.qtd + "x " + l.nome + "*: " + reais(l.unit * l.qtd));
      detalhes(l).forEach((d) => linhas.push("   " + d));
    });
    linhas.push("");
    linhas.push("Subtotal: " + reais(subtotal()));
    if (modo() === "entrega") linhas.push("Taxa de entrega: " + reais(taxa()));
    linhas.push("*Total: " + reais(subtotal() + taxa()) + "*");
    linhas.push("");
    linhas.push("*Nome:* " + f.nome.value.trim());
    if (modo() === "entrega") {
      linhas.push("*Entrega em:* " + f.endereco.value.trim());
      if (f.referencia.value.trim()) linhas.push("*Bairro/referência:* " + f.referencia.value.trim());
    } else {
      linhas.push("*Retirada no local*");
    }
    let pag = "*Pagamento:* " + f.pagamento.value;
    if (/dinheiro/i.test(f.pagamento.value)) {
      const troco = lerValor(f.troco.value);
      pag += troco ? " (troco para " + reais(troco) + ")" : " (sem troco)";
    }
    linhas.push(pag);
    if (f.obs.value.trim()) linhas.push("*Observação:* " + f.obs.value.trim());
    return linhas.join("\n").replace(/\u00a0/g, " ");
  }

  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const f = form.elements;
    const erro = $("#erro-pedido");
    let problema = "";
    let campo = null;
    if (!carrinho.length) problema = "Adicione pelo menos um item.";
    else if (!f.nome.value.trim()) { problema = "Coloque seu nome."; campo = f.nome; }
    else if (modo() === "entrega" && !f.endereco.value.trim()) { problema = "Coloque o endereço de entrega."; campo = f.endereco; }
    else if (/dinheiro/i.test(f.pagamento.value) && f.troco.value.trim() && lerValor(f.troco.value) < subtotal() + taxa()) {
      problema = "O troco precisa ser maior que o total."; campo = f.troco;
    }
    if (problema) {
      erro.textContent = problema;
      erro.hidden = false;
      if (campo) { campo.classList.add("invalido"); campo.focus(); }
      return;
    }
    erro.hidden = true;
    registrarEvento("enviar-pedido");
    const url = "https://wa.me/" + D.whatsapp + "?text=" + encodeURIComponent(montarMensagem());
    const aba = window.open(url, "_blank");
    if (!aba) window.location.href = url;
  });

  /* ---------- Estatísticas ---------- */
  function registrarEvento(nome) {
    /* Contagem de cliques em "Enviar pedido": configurada no site real
       (ver modelo/LEIA-ME.md). Aqui só chamamos o contador, se houver. */
    try {
      if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: nome, title: nome, event: true });
    } catch (_) {}
  }
  const est = D.estatisticas || {};
  if (est.cloudflareToken) {
    const s = document.createElement("script");
    s.defer = true;
    s.src = "https://static.cloudflareinsights.com/beacon.min.js";
    s.setAttribute("data-cf-beacon", JSON.stringify({ token: est.cloudflareToken }));
    document.head.appendChild(s);
  }

  /* ---------- Dados estruturados (SEO local) ---------- */
  const diasSchema = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const ld = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: D.nome,
    description: D.slogan,
    servesCuisine: D.tipo,
    telephone: "+" + D.whatsapp,
    image: new URL(D.logo || "", location.href).href,
    url: location.origin + location.pathname,
    priceRange: "R$",
    acceptsReservations: false,
    paymentAccepted: D.pagamentos.join(", "),
    address: {
      "@type": "PostalAddress",
      streetAddress: e.rua + " - " + e.bairro,
      addressLocality: e.cidade,
      addressRegion: e.uf,
      postalCode: e.cep || undefined,
      addressCountry: "BR",
    },
    hasMap: e.mapa,
    openingHoursSpecification: Object.entries(D.horario).flatMap(([d, turnos]) =>
      turnos.map(([a, b]) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: diasSchema[d], opens: a, closes: b }))
    ),
  };
  if (D.instagram) ld.sameAs = ["https://instagram.com/" + D.instagram];
  const sld = document.createElement("script");
  sld.type = "application/ld+json";
  sld.textContent = JSON.stringify(ld);
  document.head.appendChild(sld);

  atualizar();
})();
