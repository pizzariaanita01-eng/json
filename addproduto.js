(function () {
  const JSON_URL = "https://raw.githubusercontent.com/pizzariaanita01-eng/json/refs/heads/main/anotaaijson.json";

  // =========================
  // PAINEL GRANDE
  // =========================
  const painel = document.createElement("div");
  painel.style = `
    position:fixed;
    top:20px;
    right:20px;
    width:540px;
    height:700px;
    background:#1e1e2e;
    color:#fff;
    z-index:999999;
    border-radius:14px;
    font-family:Arial;
    box-shadow:0 20px 60px rgba(0,0,0,0.8);
  `;

  painel.innerHTML = `
    <div id="header" style="padding:14px;cursor:move;background:#2d2d3f;font-weight:bold;font-size:16px">
      🍕 Auto Preencher PRO
    </div>

    <div style="padding:15px;height:calc(100% - 60px);overflow:auto">

      <input id="busca" placeholder="Buscar produto..."
        style="width:100%;padding:12px;border-radius:10px;border:none;margin-bottom:10px">

      <select id="categoria"
        style="width:100%;padding:12px;border-radius:10px;border:none;margin-bottom:10px">
      </select>

      <div style="display:flex;gap:5px;margin-bottom:10px">
        <input id="novaCat" placeholder="Nova categoria..." style="flex:1;padding:10px;border-radius:8px;border:none">
        <button id="addCat" style="padding:10px;border-radius:8px;border:none;background:#4caf50;color:#fff">+</button>
      </div>

      <div id="lista"></div>

      <hr style="border-color:#444;margin:15px 0">

      <div id="sel">Nenhum selecionado</div>

      <button id="usar"
        style="width:100%;padding:14px;border:none;border-radius:10px;background:#2196f3;color:#fff;font-weight:bold;cursor:pointer">
        ⚡ Preencher no formulário
      </button>

    </div>
  `;

  document.body.appendChild(painel);

  // =========================
  // DRAG
  // =========================
  let drag = false, offsetX, offsetY;

  painel.querySelector("#header").onmousedown = (e) => {
    drag = true;
    offsetX = e.clientX - painel.offsetLeft;
    offsetY = e.clientY - painel.offsetTop;
  };

  document.addEventListener("mousemove", (e) => {
    if (!drag) return;
    painel.style.left = (e.clientX - offsetX) + "px";
    painel.style.top = (e.clientY - offsetY) + "px";
    painel.style.right = "auto";
  });

  document.addEventListener("mouseup", () => drag = false);

  // =========================
  // DADOS
  // =========================
  let categorias = [];
  let selecionado = null;
  const select = painel.querySelector("#categoria");

  function addCategoria(nome) {
    if (!nome) return;

    const opt = document.createElement("option");
    opt.value = nome;
    opt.textContent = nome;

    select.appendChild(opt);
  }

  fetch(JSON_URL)
    .then(r => r.json())
    .then(json => {
      const menus = [
        json?.data?.menu?.menu,
        json?.data?.menu?.menu_aux
      ].flat().filter(Boolean);

      categorias = menus.map(cat => ({
        nome: cat.title,
        itens: cat.itens || []
      }));

      categorias.forEach(c => addCategoria(c.nome));
    });

  // =========================
  // ADD CATEGORIA MANUAL
  // =========================
  painel.querySelector("#addCat").onclick = () => {
    const nome = painel.querySelector("#novaCat").value.trim();
    if (!nome) return alert("Digite o nome");

    addCategoria(nome);
    painel.querySelector("#novaCat").value = "";
  };

  // =========================
  // BUSCA AGRUPADA
  // =========================
  const lista = painel.querySelector("#lista");

  painel.querySelector("#busca").addEventListener("input", (e) => {
    const termo = e.target.value.toLowerCase();
    lista.innerHTML = "";

    if (termo.length < 2) return;

    categorias.forEach(cat => {
      const filtrados = cat.itens.filter(i =>
        (i.title || "").toLowerCase().includes(termo)
      );

      if (!filtrados.length) return;

      const titulo = document.createElement("div");
      titulo.textContent = cat.nome;
      titulo.style = "margin-top:12px;font-weight:bold;color:#4fc3f7";

      lista.appendChild(titulo);

      filtrados.slice(0, 5).forEach(item => {
        const div = document.createElement("div");
        div.textContent = `${item.title} - R$ ${item.price || ""}`;
        div.style = "padding:8px;cursor:pointer";

        div.onclick = () => {
          selecionado = item;
          painel.querySelector("#sel").innerHTML =
            `Selecionado: <b>${item.title}</b>`;
        };

        lista.appendChild(div);
      });
    });
  });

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

  // 🔥 PREÇO CORRETO (SEU MÉTODO)
  function digitarPreco(valor) {
    const input = document.querySelector('.form-item_price .el-input-line__inner');
    if (!input) return;

    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;

    input.focus();
    setter.call(input, '');
    input.dispatchEvent(new Event('input', { bubbles: true }));

    const apenasDigitos = String(Math.round(parseFloat(valor || 0) * 1000));

    for (const char of apenasDigitos) {
      input.dispatchEvent(new KeyboardEvent('keydown', { key: char, bubbles: true }));
      input.dispatchEvent(new KeyboardEvent('keypress', { key: char, bubbles: true }));

      setter.call(input, input.value + char);

      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new KeyboardEvent('keyup', { key: char, bubbles: true }));
    }

    input.dispatchEvent(new Event('change', { bubbles: true }));
    input.blur();
  }

  function selecionarCategoria(nome) {
    const bloco = [...document.querySelectorAll(".el-form-item")]
      .find(el => el.innerText.includes("Categoria definida"));

    if (!bloco) return;

    const select = bloco.querySelector(".el-select");
    if (!select) return;

    select.click();

    setTimeout(() => {
      document.querySelectorAll(".el-select-dropdown__item").forEach(op => {
        if (op.innerText.trim() === nome) {
          op.click();
        }
      });
    }, 400);
  }

  function preencher(item) {
    const nome = document.querySelector('input[placeholder="Nome do item"]');
    const desc = document.querySelector('input[placeholder="Listar ingredientes, preparação etc."]');

    setValue(nome, item.title || "");
    setValue(desc, item.description || "");

    digitarPreco(item.price);

    const cat = select.value;
    if (cat) selecionarCategoria(cat);

    console.log("✅ preenchido:", item.title);
  }

  // =========================
  // BOTÃO
  // =========================
  painel.querySelector("#usar").onclick = () => {
    if (!selecionado) {
      alert("Seleciona um item primeiro");
      return;
    }

    preencher(selecionado);
  };

})();
