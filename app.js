"use strict";

/* ---------- Utilidades ---------- */
const $ = (sel, raiz = document) => raiz.querySelector(sel);
const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const cent = (v) => Math.round(v * 100); // contas sempre em centavos
const fmt = (c) => (c / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }).replace(/\u00a0/g, " ");
const produto = (id) => PRODUTOS.find((p) => p.id === id);
const lerNumero = (t) => {
  t = String(t).replace(/[^\d.,]/g, "");
  if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
  return parseFloat(t);
};

/* ---------- localStorage ---------- */
const guarda = {
  ler(chave, padrao) {
    try { return JSON.parse(localStorage.getItem("jitsu:" + chave)) ?? padrao; } catch { return padrao; }
  },
  gravar(chave, valor) {
    try { localStorage.setItem("jitsu:" + chave, JSON.stringify(valor)); } catch { /* navegação privada: segue só na memória */ }
  },
};

const linhaValida = (l) => {
  const p = produto(l?.id);
  return p && !p.esgotado && l.qtd > 0 && (!p.escolha || p.escolha.opcoes.some((o) => o.nome === l.opcao));
};
let sacola = guarda.ler("sacola", []).filter(linhaValida);
let cliente = guarda.ler("cliente", {});
let pedidos = guarda.ler("pedidos", []);

/* ---------- Preços ---------- */
function precoUnitario(l) {
  const p = produto(l.id);
  const op = p.escolha?.opcoes.find((o) => o.nome === l.opcao);
  return cent(op?.preco ?? p.preco) + (l.molhos?.length || 0) * cent(PRECO_MOLHO);
}
const subtotal = () => sacola.reduce((s, l) => s + precoUnitario(l) * l.qtd, 0);
const quantidade = () => sacola.reduce((s, l) => s + l.qtd, 0);

const localEntrega = () => LOJA.bairros.find((b) => b.nome === cliente.bairro);
const nomeBairro = () => (localEntrega()?.pedirBairro ? cliente.outroBairro : cliente.bairro).trim();

// null = taxa ainda não definida
function taxa() {
  if (cliente.modo === "retirada") return 0;
  if (LOJA.bairros.length) {
    const b = localEntrega();
    return b ? cent(b.taxa) : null;
  }
  return LOJA.taxaEntrega == null ? null : cent(LOJA.taxaEntrega);
}

const detalhes = (l) => [
  l.opcao,
  l.sem?.length && "Sem: " + l.sem.join(", "),
  l.molhos?.length && "Molho extra: " + l.molhos.join(", "),
  l.obs && "Obs.: " + l.obs,
].filter(Boolean);

/* ---------- Página ---------- */
function descricao(p) {
  return p.descricao || p.ingredientes.map((i, n) => (n ? i[0].toLowerCase() + i.slice(1) : i)).join(", ") + ".";
}
// O que o cliente pode tirar. O combo usa os ingredientes do hambúrguer dele.
function removiveis(p) {
  const lanche = p.ingredientes ? p : PRODUTOS.find((x) => x.combo === p.id);
  return (lanche?.ingredientes || []).filter((i) => !/^(pão|blend)/i.test(i));
}
function faixa(p) {
  return p.faixa ? `<span class="faixa ${p.faixa}"><i></i>Faixa ${p.faixa}</span>` : "";
}
function cartao(p) {
  const simples = p.categoria !== "combos" && p.categoria !== "burgers";
  const preco = `<span class="preco">${p.escolha?.opcoes.some((o) => o.preco > p.preco) ? "A partir de " : ""}${fmt(cent(p.preco))}</span>`;
  const mais = p.esgotado ? "<span>Esgotado</span>" : '<span class="mais" aria-hidden="true">+</span>';
  const foto = `<span class="foto ${p.fundoClaro ? "clara" : ""}"><img src="${p.imagem}" alt="" loading="lazy"></span>`;
  const texto = `<h3>${esc(p.nome)}</h3>${faixa(p)}<span class="desc">${esc(descricao(p))}</span>`;
  return `<button class="cartao" type="button" data-item="${p.id}" ${p.esgotado ? "disabled" : ""}>${foto}${
    simples ? `<span>${texto}${preco}</span>${mais}` : `<span class="info">${texto}<span class="pe">${preco}${mais}</span></span>`
  }</button>`;
}
const linkLoja = (url, texto) => (url ? `<a class="link-loja" href="${esc(url)}" target="_blank" rel="noopener">${esc(texto)}</a>` : "");
function montarPagina() {
  $("#aviso-config").hidden = Boolean(LOJA.whatsapp);
  $("#capa-info").textContent = ["Hambúrguer artesanal no pão brioche. Monte seu pedido e envie pelo WhatsApp.", LOJA.horario && LOJA.horario + "."].filter(Boolean).join(" ");
  const destaque = produto("combo-mata-leao");
  const botao = $("#capa-botao");
  if (destaque && !destaque.esgotado) {
    botao.innerHTML = `Pedir ${esc(destaque.nome)} <span>${fmt(cent(destaque.preco))}</span>`;
    botao.dataset.item = destaque.id;
  } else botao.hidden = true;

  $("#abas").innerHTML = CATEGORIAS.map((c) => `<a href="#${c.id}">${esc(c.aba || c.nome)}</a>`).join("");
  $("#cardapio").innerHTML = CATEGORIAS.map((c) => {
    const estilo = c.id === "combos" || c.id === "burgers" ? c.id : "simples";
    return `<section class="secao" id="${c.id}"><h2>${esc(c.nome)}</h2>${c.texto ? `<p>${esc(c.texto)}</p>` : ""}
      <div class="lista lista-${estilo}">${PRODUTOS.filter((p) => p.categoria === c.id).map(cartao).join("")}</div></section>`;
  }).join("");
  const mapa = linkLoja(LOJA.mapa, "Como chegar");
  const insta = linkLoja(LOJA.instagram, "Instagram");
  const zap = LOJA.whatsapp.replace(/\D/g, "");
  $("#rodape-links").innerHTML = linkLoja(zap && "https://wa.me/" + zap, "WhatsApp " + zap.replace(/^55(\d\d)(\d{4,5})(\d{4})$/, "($1) $2-$3")) + insta + mapa;
  $("#rodape").textContent = [LOJA.nome, LOJA.endereco, LOJA.horario].filter(Boolean).join(" | ");

  const marcar = () => {
    const secoes = [...document.querySelectorAll(".secao")];
    const fim = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    const atual = fim ? secoes.at(-1) : secoes.filter((s) => s.getBoundingClientRect().top < 140).at(-1) || secoes[0];
    document.querySelectorAll("#abas a").forEach((a) => {
      const ativa = a.hash === "#" + atual.id;
      if (ativa === a.hasAttribute("aria-current")) return;
      a.toggleAttribute("aria-current", ativa);
      if (ativa) $("#abas").scrollTo({ left: a.offsetLeft - 60 });
    });
  };
  addEventListener("scroll", marcar, { passive: true });
  marcar();
}
function atualizarBarra() {
  const n = quantidade();
  $("#barra-sacola").hidden = !n;
  $("#barra-qtd").textContent = n;
  $("#barra-total").textContent = fmt(subtotal());
  $("#barra-sacola").setAttribute("aria-label", `Ver sacola, ${n} ${n === 1 ? "item" : "itens"}, ${fmt(subtotal())}`);
  $("#abrir-pedidos").hidden = !pedidos.length;
}
function salvarSacola() {
  guarda.gravar("sacola", sacola);
  atualizarBarra();
}

/* ---------- Navegação entre telas ----------
   Cada tela entra no histórico para o botão Voltar do celular
   fechar a tela, e não sair do cardápio. */
let rascunho = null; // item sendo montado
const dlgItem = $("#dlg-item");
const dlgSacola = $("#dlg-sacola");

function abrir(tela, { trocar = false } = {}) {
  const nivel = history.state?.nivel || 0;
  const estado = { tela, nivel: trocar && nivel ? nivel : nivel + 1 };
  history[trocar && nivel ? "replaceState" : "pushState"](estado, "");
  mostrar();
}
const voltar = () => history.back();
function fecharTudo() {
  const n = history.state?.nivel || 0;
  if (n) history.go(-n);
}
function mostrar() {
  const tela = history.state?.tela;
  if (dlgLimpar.open) dlgLimpar.close();
  if (tela === "item" && !rascunho) return fecharTudo();
  const alvo = tela === "item" ? dlgItem : tela ? dlgSacola : null;
  for (const d of [dlgItem, dlgSacola]) if (d !== alvo && d.open) d.close();
  if (!alvo) return;
  ({ item: telaItem, sacola: telaSacola, entrega: telaEntrega, enviado: telaEnviado, pedidos: telaPedidos })[tela]();
  if (!alvo.open) alvo.showModal();
  $(".rolagem", alvo).scrollTop = 0;
}
addEventListener("popstate", mostrar);
for (const d of [dlgItem, dlgSacola]) {
  d.addEventListener("cancel", (e) => { e.preventDefault(); voltar(); });
  d.addEventListener("click", (e) => { if (e.target === d) fecharTudo(); });
}

/* ---------- Tela do item ---------- */
function abrirItem(id, indice = null) {
  rascunho = indice === null
    ? { id, qtd: 1, opcao: null, sem: [], molhos: [], obs: "", indice: null }
    : { sem: [], molhos: [], obs: "", ...structuredClone(sacola[indice]), indice };
  abrir("item", { trocar: indice !== null });
}
function telaItem() {
  const r = rascunho;
  const p = produto(r.id);
  const combo = p.combo && r.indice === null ? produto(p.combo) : null;
  dlgItem.innerHTML = `
    <button class="fechar" type="button" data-acao="fechar-item" aria-label="Fechar">×</button>
    <div class="rolagem">
      <div class="item-foto ${p.fundoClaro ? "clara" : ""}"><img src="${p.imagem}" alt=""></div>
      <form class="item-corpo" id="form-item">
        <h2 id="titulo-item">${esc(p.nome)}</h2>
        ${faixa(p)}
        <p>${esc(descricao(p))}</p>
        ${p.escolha ? "" : `<p class="preco">${fmt(cent(p.preco))}</p>`}
        ${p.escolha ? `<fieldset><legend>${esc(p.escolha.titulo)}</legend>${p.escolha.opcoes.map((o) => `
          <label class="opcao"><span>${esc(o.nome)}</span><span class="preco">${fmt(cent(o.preco ?? p.preco))}</span>
          <input type="radio" name="opcao" value="${esc(o.nome)}" ${o.nome === r.opcao ? "checked" : ""}></label>`).join("")}
          <p class="erro" id="erro-opcao" hidden>Escolha uma opção para adicionar.</p></fieldset>` : ""}
        ${combo && !combo.esgotado ? `<label class="opcao oferta"><span>Fazer combo<small>Com batata frita e Coca-Cola lata</small></span>
          <span class="preco">+ ${fmt(cent(combo.preco) - cent(p.preco))}</span><input type="checkbox" name="combo" ${r.combo ? "checked" : ""}></label>` : ""}
        ${p.molhos ? `<fieldset><legend>Molho extra</legend>${MOLHOS.map((m) => `
          <label class="opcao"><span>${esc(m)}</span><span class="preco">+ ${fmt(cent(PRECO_MOLHO))}</span>
          <input type="checkbox" name="molhos" value="${esc(m)}" ${r.molhos.includes(m) ? "checked" : ""}></label>`).join("")}</fieldset>` : ""}
        ${removiveis(p).length ? `<fieldset><legend>Quer tirar alguma coisa?</legend><div class="fichas">${removiveis(p).map((i) => `
          <label><input type="checkbox" name="sem" value="${esc(i)}" ${r.sem.includes(i) ? "checked" : ""}><span>${esc(i)}</span></label>`).join("")}</div></fieldset>` : ""}
        <label class="campo"><span>Observação</span>
          <textarea name="obs" maxlength="200" placeholder="${esc(p.dicaObservacao || "Algum pedido especial?")}">${esc(r.obs)}</textarea></label>
      </form>
    </div>
    <div class="folha-pe linha-acao">
      <div class="qtd"><button type="button" data-acao="item-menos" aria-label="Diminuir">−</button><b id="item-qtd"></b><button type="button" data-acao="item-mais" aria-label="Aumentar">+</button></div>
      <button class="botao" type="button" data-acao="item-salvar"><span>${r.indice === null ? "Adicionar" : "Salvar"}</span><span id="item-total"></span></button>
    </div>`;
  atualizarItem();
}
function atualizarItem() {
  const r = rascunho;
  const f = new FormData($("#form-item"));
  r.opcao = f.get("opcao");
  r.molhos = f.getAll("molhos");
  r.sem = f.getAll("sem");
  r.obs = f.get("obs").trim();
  r.combo = f.has("combo");
  const id = r.combo ? produto(r.id).combo : r.id;
  $("#item-qtd").textContent = r.qtd;
  $("#item-total").textContent = fmt(precoUnitario({ ...r, id }) * r.qtd);
  if (r.opcao) $("#erro-opcao")?.setAttribute("hidden", "");
}
dlgItem.addEventListener("input", atualizarItem);
dlgItem.addEventListener("submit", (e) => e.preventDefault());

function salvarItem() {
  atualizarItem();
  const { indice, combo, ...linha } = rascunho;
  const p = produto(linha.id);
  if (p.escolha && !linha.opcao) {
    $("#erro-opcao").hidden = false;
    $("#form-item [name=opcao]").focus();
    return;
  }
  if (combo) linha.id = p.combo;
  if (indice !== null) sacola.splice(indice, 1);
  const chave = (l) => JSON.stringify([l.id, l.opcao, l.sem, l.molhos, l.obs]);
  const igual = sacola.find((l) => chave(l) === chave(linha));
  if (igual) igual.qtd += linha.qtd;
  else sacola.splice(indice ?? sacola.length, 0, linha);
  salvarSacola();
  $("#anuncio").textContent = `${produto(linha.id).nome} na sacola`;
  if (indice !== null) abrir("sacola", { trocar: true });
  else voltar();
}

/* ---------- Sacola ---------- */
const topo = (titulo, volta, extra = "") => `<div class="sacola-topo">${volta ? '<button class="link" type="button" data-acao="voltar">Voltar</button>' : ""}
  <h2 id="titulo-sacola">${titulo}</h2>${extra}<button class="fechar" type="button" data-acao="fechar" aria-label="Fechar">×</button></div>`;

function htmlTotais() {
  const t = taxa();
  const retirada = cliente.modo === "retirada";
  return `<div class="totais" id="totais"><div><span>Subtotal</span><span>${fmt(subtotal())}</span></div>
    ${retirada ? "" : `<div><span>Taxa de entrega</span><span>${t === null ? (LOJA.bairros.length ? "Escolha o local" : "A confirmar") : t ? fmt(t) : "Grátis"}</span></div>`}
    <div class="total"><span>${t === null ? "Total sem a taxa" : "Total"}</span><span>${fmt(subtotal() + (t || 0))}</span></div></div>`;
}
function telaSacola() {
  dlgSacola.innerHTML = topo("Sua sacola", false, sacola.length ? '<button class="link limpar" type="button" data-acao="pedir-limpar">Limpar</button>' : "") + (sacola.length ? `
    <div class="rolagem"><div class="sacola-corpo">
      ${sacola.map((l, i) => {
        const p = produto(l.id);
        return `<div class="linha"><span class="foto ${p.fundoClaro ? "clara" : ""}"><img src="${p.imagem}" alt=""></span><div>
          <div class="topo"><h3>${esc(p.nome)}</h3><span class="preco">${fmt(precoUnitario(l) * l.qtd)}</span></div>
          <ul>${detalhes(l).map((d) => `<li>${esc(d)}</li>`).join("")}</ul>
          <div class="controles"><button class="link" type="button" data-acao="editar" data-i="${i}" aria-label="Editar ${esc(p.nome)}">Editar</button>
          <div class="qtd"><button type="button" data-acao="menos" data-i="${i}" aria-label="${l.qtd === 1 ? "Remover" : "Diminuir"} ${esc(p.nome)}">−</button><b>${l.qtd}</b><button type="button" data-acao="mais" data-i="${i}" aria-label="Aumentar ${esc(p.nome)}">+</button></div></div>
        </div></div>`;
      }).join("")}
    </div></div>
    <div class="folha-pe"><div class="totais"><div class="total"><span>Subtotal</span><span>${fmt(subtotal())}</span></div></div>
      <button class="botao largo" type="button" data-acao="ir-entrega">Continuar para entrega</button></div>`
    : `<div class="rolagem"><div class="sacola-corpo vazio"><p>Sua sacola está vazia. Escolha um hambúrguer para começar.</p>
      <button class="botao" type="button" data-acao="fechar">Ver cardápio</button></div></div>`);
}

const dlgLimpar = $("#dlg-limpar");
function pedirLimpar() {
  const n = quantidade();
  $("#texto-limpar").textContent = n === 1 ? "O item que você escolheu será removido." : `Os ${n} itens que você escolheu serão removidos.`;
  dlgLimpar.showModal();
}
function limparSacola() {
  dlgLimpar.close();
  sacola = [];
  salvarSacola();
  telaSacola();
  $("#anuncio").textContent = "Sacola limpa";
}
dlgLimpar.addEventListener("click", (e) => { if (e.target === dlgLimpar) dlgLimpar.close(); });

/* ---------- Entrega e pagamento ---------- */
const campo = (nome, rotulo, extra = "") => `<label class="campo"><span>${rotulo}</span>
  <input name="${nome}" value="${esc(cliente[nome])}" maxlength="120" ${extra}></label>`;

function telaEntrega() {
  if (!sacola.length) return telaSacola();
  if (!LOJA.aceitaRetirada || !cliente.modo) cliente.modo = "entrega";
  const radio = (nome, valor, texto) => `<label><input type="radio" name="${nome}" value="${esc(valor)}" ${cliente[nome] === valor ? "checked" : ""}><span>${esc(texto)}</span></label>`;
  dlgSacola.innerHTML = topo("Entrega", true) + `
    <div class="rolagem"><form class="sacola-corpo" id="form-entrega" novalidate>
      ${LOJA.aceitaRetirada ? `<fieldset><legend>Como você quer receber?</legend><div class="modos">${radio("modo", "entrega", "Entrega")}${radio("modo", "retirada", "Retirar na loja")}</div></fieldset>` : ""}
      ${campo("nome", "Seu nome", 'autocomplete="name"')}
      <div id="endereco">
        ${LOJA.bairros.length ? `<label class="campo"><span>Local de entrega</span><select name="bairro"><option value="">Selecione</option>${LOJA.bairros.map((b) =>
          `<option value="${esc(b.nome)}" ${b.nome === cliente.bairro ? "selected" : ""}>${esc(b.nome)} (${fmt(cent(b.taxa))})</option>`).join("")}</select></label><div id="outro-bairro">${campo("outroBairro", "Qual é o bairro?", 'autocomplete="address-level3"')}</div>`
          : campo("bairro", "Bairro", 'autocomplete="address-level3"')}
        ${campo("rua", "Rua", 'autocomplete="address-line1"')}
        <div class="dupla">${campo("numero", "Número")}${campo("complemento", "Complemento (opcional)")}</div>
        ${campo("referencia", "Ponto de referência (opcional)")}
      </div>
      <div id="local-retirada">${LOJA.endereco ? `<p class="campo">${esc(LOJA.endereco)}</p>` : ""}${linkLoja(LOJA.mapa, "Ver onde fica a loja")}</div>
      <fieldset id="pagamentos"><legend>Forma de pagamento</legend>${LOJA.pagamentos.map((f) => `
        <label class="opcao"><span>${esc(f)}</span><input type="radio" name="pagamento" value="${esc(f)}" ${cliente.pagamento === f ? "checked" : ""}></label>`).join("")}</fieldset>
      <div id="troco">${campo("troco", "Troco para quanto? (opcional)", 'inputmode="decimal" placeholder="Ex.: 100"')}</div>
    </form></div>
    <div class="folha-pe">${htmlTotais()}<button class="botao largo" type="button" data-acao="enviar">Enviar pedido no WhatsApp</button></div>`;
  ajustarEntrega();
}
function ajustarEntrega() {
  $("#endereco").hidden = cliente.modo === "retirada";
  $("#local-retirada").hidden = cliente.modo !== "retirada";
  $("#outro-bairro")?.toggleAttribute("hidden", !localEntrega()?.pedirBairro);
  $("#troco").hidden = cliente.pagamento !== "Dinheiro";
  $("#totais").outerHTML = htmlTotais();
}
dlgSacola.addEventListener("input", (e) => {
  if (!e.target.form || e.target.form.id !== "form-entrega") return;
  cliente[e.target.name] = e.target.value;
  guarda.gravar("cliente", cliente);
  limparErro(e.target);
  ajustarEntrega();
});
dlgSacola.addEventListener("submit", (e) => { e.preventDefault(); enviar(); });

function limparErro(el) {
  el.removeAttribute("aria-invalid");
  el.closest(".campo, fieldset")?.querySelector(".erro")?.remove();
}
function validar() {
  const form = $("#form-entrega");
  form.querySelectorAll(".erro").forEach((e) => e.remove());
  form.querySelectorAll("[aria-invalid]").forEach((e) => e.removeAttribute("aria-invalid"));
  const erros = [];
  const exigir = (nome, msg) => { if (!cliente[nome]?.trim()) erros.push([nome, msg]); };
  exigir("nome", "Informe seu nome.");
  if (cliente.modo === "entrega") {
    if (LOJA.bairros.length && !localEntrega()) erros.push(["bairro", "Escolha o local de entrega."]);
    else if (localEntrega()?.pedirBairro) exigir("outroBairro", "Informe o bairro.");
    else exigir("bairro", "Informe o bairro.");
    exigir("rua", "Informe a rua.");
    exigir("numero", "Informe o número.");
  }
  if (!LOJA.pagamentos.includes(cliente.pagamento)) erros.push(["pagamento", "Escolha a forma de pagamento."]);
  if (cliente.pagamento === "Dinheiro" && cliente.troco?.trim()) {
    const v = cent(lerNumero(cliente.troco));
    if (!(v >= subtotal() + (taxa() || 0))) erros.push(["troco", "O valor precisa cobrir o total do pedido."]);
  }
  for (const [nome, msg] of erros) {
    const el = form.elements[nome];
    const input = el instanceof RadioNodeList ? el[0] : el;
    if (input.type !== "radio") input.setAttribute("aria-invalid", "true");
    input.closest(".campo, fieldset").insertAdjacentHTML("beforeend", `<p class="erro" role="alert">${msg}</p>`);
  }
  if (erros.length) {
    const el = form.elements[erros[0][0]];
    (el instanceof RadioNodeList ? el[0] : el).focus();
  }
  return !erros.length;
}

/* ---------- Mensagem do WhatsApp ---------- */
function montarMensagem(numero, data) {
  const t = taxa();
  const c = cliente;
  const m = [`*NOVO PEDIDO #${numero}*`, LOJA.nome, data, "", "*ITENS*"];
  for (const l of sacola) {
    m.push(`*${l.qtd}x ${produto(l.id).nome}* - ${fmt(precoUnitario(l) * l.qtd)}`);
    for (const d of detalhes(l)) m.push(`   ${d}`);
  }
  m.push("", `Subtotal: ${fmt(subtotal())}`);
  if (c.modo === "entrega") m.push(`Taxa de entrega: ${t === null ? "a confirmar" : t ? fmt(t) : "grátis"}`);
  m.push(`*TOTAL${t === null ? " (sem a taxa)" : ""}: ${fmt(subtotal() + (t || 0))}*`, "");
  if (c.modo === "entrega") {
    m.push("*ENTREGAR EM*", `${c.rua.trim()}, ${c.numero.trim()}`);
    if (c.complemento?.trim()) m.push(`Complemento: ${c.complemento.trim()}`);
    m.push(`Bairro: ${nomeBairro()}`);
    if (c.referencia?.trim()) m.push(`Referência: ${c.referencia.trim()}`);
  } else m.push("*RETIRAR NA LOJA*");
  m.push("", `*Cliente:* ${c.nome.trim()}`, `*Pagamento:* ${c.pagamento}`);
  if (c.pagamento === "Dinheiro") m.push(c.troco?.trim() ? `Troco para ${fmt(cent(lerNumero(c.troco)))}` : "Não precisa de troco");
  return m.join("\n");
}
const linkWhats = (texto) => `https://wa.me/${LOJA.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(texto)}`;

function enviar() {
  if (!sacola.length || !validar()) return;
  const agora = new Date();
  const numero = String(agora.getTime()).slice(-5);
  const data = agora.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
  const texto = montarMensagem(numero, data);
  pedidos = [{ numero, data, texto, total: subtotal() + (taxa() || 0), itens: sacola }, ...pedidos].slice(0, 10);
  guarda.gravar("pedidos", pedidos);
  sacola = [];
  salvarSacola();
  abrir("enviado", { trocar: true });
  const url = linkWhats(texto);
  if (!window.open(url, "_blank")) location.href = url; // pop-up bloqueado
}
function telaEnviado() {
  const p = pedidos[0];
  if (!p) return telaSacola();
  dlgSacola.innerHTML = topo("Falta só enviar") + `<div class="rolagem"><div class="sacola-corpo vazio">
    <p>Seu pedido #${esc(p.numero)} está escrito no WhatsApp. Toque em enviar na conversa para a loja receber.</p>
    <a class="botao" href="${esc(linkWhats(p.texto))}" target="_blank" rel="noopener">Abrir o WhatsApp de novo</a>
    <p><button class="link" type="button" data-acao="fechar">Voltar ao cardápio</button></p></div></div>`;
}

/* ---------- Pedidos anteriores ---------- */
function telaPedidos() {
  dlgSacola.innerHTML = topo("Meus pedidos") + `<div class="rolagem"><div class="sacola-corpo">${pedidos.map((p, i) => `
    <div class="pedido"><div class="topo"><span>${esc(p.data)}</span><span class="preco">${fmt(p.total)}</span></div>
    <p>${p.itens.map((l) => `${l.qtd}x ${esc(produto(l.id)?.nome || "Item fora do cardápio")}`).join(", ")}</p>
    <button class="botao secundario largo" type="button" data-acao="repetir" data-i="${i}">Pedir de novo</button></div>`).join("")}</div></div>`;
}
function repetir(i) {
  const itens = structuredClone(pedidos[i].itens);
  const validos = itens.filter(linhaValida);
  sacola.push(...validos);
  salvarSacola();
  abrir("sacola", { trocar: true });
  if (validos.length < itens.length) {
    $(".sacola-corpo", dlgSacola).insertAdjacentHTML("afterbegin", '<p class="erro" role="alert">Alguns itens desse pedido não estão mais disponíveis.</p>');
  }
}

/* ---------- Cliques ---------- */
function mudarQtd(i, delta) {
  sacola[i].qtd += delta;
  if (sacola[i].qtd < 1) sacola.splice(i, 1);
  salvarSacola();
  const y = $(".rolagem", dlgSacola).scrollTop;
  telaSacola();
  $(".rolagem", dlgSacola).scrollTop = y;
  const alvo = $(`[data-acao=${delta > 0 ? "mais" : "menos"}][data-i="${i}"]`, dlgSacola) || $(".fechar", dlgSacola);
  alvo.focus({ preventScroll: true });
}
const acoes = {
  "fechar-item": () => (rascunho.indice === null ? voltar() : abrir("sacola", { trocar: true })),
  "item-menos": () => { rascunho.qtd = Math.max(1, rascunho.qtd - 1); atualizarItem(); },
  "item-mais": () => { rascunho.qtd++; atualizarItem(); },
  "item-salvar": salvarItem,
  "ir-entrega": () => abrir("entrega"),
  editar: (i) => abrirItem(sacola[i].id, i),
  mais: (i) => mudarQtd(i, 1),
  menos: (i) => mudarQtd(i, -1),
  fechar: fecharTudo,
  "pedir-limpar": pedirLimpar,
  "limpar-sacola": limparSacola,
  "manter-sacola": () => dlgLimpar.close(),
  voltar, enviar, repetir,
};
document.addEventListener("click", (e) => {
  const aba = e.target.closest("#abas a");
  if (aba) { // salto direto, sem encher o histórico do botão Voltar
    e.preventDefault();
    $(aba.hash).scrollIntoView();
    return;
  }
  const acao = e.target.closest("[data-acao]");
  if (acao) return acoes[acao.dataset.acao](Number(acao.dataset.i));
  const item = e.target.closest("[data-item]");
  if (item) abrirItem(item.dataset.item);
});
$("#barra-sacola").addEventListener("click", () => abrir("sacola"));
$("#abrir-pedidos").addEventListener("click", () => abrir("pedidos"));

/* ---------- Início ---------- */
history.replaceState(null, "");
montarPagina();
atualizarBarra();
