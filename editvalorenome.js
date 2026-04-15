(function () {

  let tipoSelecionado = "pizza";
  let dadosAtual = null;

  // =========================
  // PAINEL
  // =========================
  const painel = document.createElement("div");
  painel.style = `
    position:fixed;
    top:20px;
    right:20px;
    width:340px;
    background:#1e1e2e;
    color:#fff;
    z-index:999999;
    border-radius:12px;
    padding:15px;
    font-family:Arial;
    box-shadow:0 10px 30px rgba(0,0,0,0.6);
  `;

  painel.innerHTML = `
    <h3 style="margin-top:0">⚡ Ajuste +15%</h3>

    <label>Tipo:</label>
    <select id="tipoSelect" style="width:100%;padding:8px;margin:8px 0">
      <option value="pizza">Pizza</option>
      <option value="esfiha">Esfiha</option>
      <option value="broto">Broto</option>
    </select>

    <div id="preview" style="
      background:#2a2a3f;
      padding:10px;
      border-radius:8px;
      font-size:13px;
      min-height:70px;
      margin-bottom:10px;
      white-space:pre-line;
    ">
      Aguardando dados...
    </div>

    <button id="btnAplicar"
      style="width:100%;padding:12px;background:#2196f3;border:none;color:#fff;border-radius:8px;font-weight:bold">
      Aplicar alteração
    </button>
  `;

  document.body.appendChild(painel);

  document.getElementById("tipoSelect").onchange = (e) => {
    tipoSelecionado = e.target.value;
  };

  const preview = document.getElementById("preview");

  // =========================
  // FUNÇÕES
  // =========================

  function setValue(el, val) {
    if (!el) return;

    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;

    el.focus();
    setter.call(el, val);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }

  // 🔥 FUNÇÃO 100% CORRIGIDA (IGUAL SEU SCRIPT QUE FUNCIONA)
  function digitarPreco(input, valor) {
    input.focus();

    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;

    // limpa
    setter.call(input, '');
    input.dispatchEvent(new Event('input', { bubbles: true }));

    // 🔥 PADRÃO CORRETO
    const apenasDigitos = String(Math.round(valor * 1000));

    for (const char of apenasDigitos) {
      input.dispatchEvent(new KeyboardEvent('keydown', { key: char, bubbles: true }));
      input.dispatchEvent(new KeyboardEvent('keypress', { key: char, bubbles: true }));

      setter.call(input, input.value + char);

      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new KeyboardEvent('keyup', { key: char, bubbles: true }));
    }

    input.dispatchEvent(new Event('change', { bubbles: true }));
    input.blur();
    input.dispatchEvent(new Event('blur', { bubbles: true }));
  }

  function pegarPreco(input) {
    const valorStr = input.value
      .replace(/[^0-9.,]/g, '')
      .replace(',', '.');

    return parseFloat(valorStr);
  }

  // =========================
  // MONITOR (PREVIEW)
  // =========================
  setInterval(() => {

    const inputNome = document.querySelector('.el-autocomplete .el-input__inner');
    const inputPreco = document.querySelector('.form-item_price .el-input-line__inner');

    if (!inputNome || !inputPreco) return;

    const nome = inputNome.value.trim();
    const numero = pegarPreco(inputPreco);

    if (!nome || isNaN(numero) || numero <= 0) return;

    let nomeFinal = nome;

    if (tipoSelecionado === "pizza") {
      nomeFinal = nome.toLowerCase().includes("pizza") ? nome : "Pizza de " + nome;
    }

    if (tipoSelecionado === "esfiha") {
      nomeFinal = nome.toLowerCase().includes("esfiha") ? nome : "Esfiha de " + nome;
    }

    if (tipoSelecionado === "broto") {
      nomeFinal = nome.toLowerCase().includes("broto") ? nome : "Pizza Broto de " + nome;
    }

    const novo = Math.round(numero * 1.15 * 100) / 100;

    dadosAtual = {
      nomeFinal,
      novo,
      inputNome,
      inputPreco
    };

    preview.innerText =
`Prévia:
${nomeFinal}

Atual: R$ ${numero.toFixed(2)}
Novo: R$ ${novo.toFixed(2)}`;

  }, 800);

  // =========================
  // BOTÃO
  // =========================
  document.getElementById("btnAplicar").onclick = () => {

    if (!dadosAtual) {
      alert("Nada para aplicar");
      return;
    }

    setValue(dadosAtual.inputNome, dadosAtual.nomeFinal);
    digitarPreco(dadosAtual.inputPreco, dadosAtual.novo);

    preview.innerText = "✅ Aplicado com sucesso!";
  };

})();
