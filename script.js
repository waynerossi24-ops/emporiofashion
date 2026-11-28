const menu = document.getElementById('menuPrincipal');

if (menu) {
    menu.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            const collapse = bootstrap.Collapse.getInstance(menu);
            if (collapse) {
                collapse.hide();
            }
        });
    });
}

// CARROSSEL

let slideAtual = 0;

function mostrarSlide(indice) {
    const slides = document.querySelectorAll("#carrossel .slide");
    const bolinhas = document.querySelectorAll("#carrossel .bolinha");

    if (slides.length === 0) return;

    slideAtual = (indice + slides.length) % slides.length;

    slides.forEach((slide, i) => {
        slide.classList.toggle("ativo", i === slideAtual);
    });

    bolinhas.forEach((bolinha, i) => {
        bolinha.classList.toggle("ativa", i === slideAtual);
    });
}

function mudarSlide(direcao) {
    mostrarSlide(slideAtual + direcao);
}

function irParaSlide(indice) {
    mostrarSlide(indice);
}

if (document.querySelector("#carrossel .slide")) {
    setInterval(() => {
        mudarSlide(1);
    }, 5000);
}

// PESQUISA NA NAVBAR

const botaoPesquisa = document.getElementById("botaoPesquisa");
const barraPesquisa = document.getElementById("barraPesquisa");
const fecharPesquisa = document.getElementById("fecharPesquisa");
const inputDaLupa = document.getElementById("campoPesquisa");

if (botaoPesquisa && barraPesquisa && fecharPesquisa && inputDaLupa) {
    botaoPesquisa.addEventListener("click", () => {
        barraPesquisa.classList.add("ativa");
        inputDaLupa.focus();
    });

    fecharPesquisa.addEventListener("click", () => {
        barraPesquisa.classList.remove("ativa");
        inputDaLupa.value = "";
    });

    inputDaLupa.addEventListener("keydown", event => {
        if (event.key === "Enter") {
            pesquisarProdutos(inputDaLupa.value);
        }
    });
}

function pesquisarProdutos(termo) {
    const pesquisa = termo.trim();

    if (!pesquisa) return;

    window.location.href = "pesquisa.html?q=" + encodeURIComponent(pesquisa);
}

// SISTEMA DE PESQUISA DE PRODUTOS

const resultadosPesquisa = document.getElementById("resultadosPesquisa");

if (resultadosPesquisa) {
    const parametros = new URLSearchParams(window.location.search);
    const termo = parametros.get("q") || "";

    const textoPesquisa = document.getElementById("textoPesquisa");
    const mensagemSemResultados = document.getElementById("mensagemSemResultados");

    function normalizar(texto) {
        return texto
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .trim();
    }

    textoPesquisa.textContent = 'Você pesquisou por: "' + termo + '"';

    async function buscarEmPagina(pagina) {
        try {
            const resposta = await fetch(pagina);

            if (!resposta.ok) return [];

            const html = await resposta.text();
            const documento = new DOMParser().parseFromString(html, "text/html");

            return Array.from(documento.querySelectorAll(".card-vestido"));
        } catch (erro) {
            console.error("Erro ao carregar " + pagina, erro);
            return [];
        }
    }

    async function carregarPesquisa() {
        const paginas = [
            "vestidos.html",
            "saias.html",
            "blusas.html"
        ];

        const listas = await Promise.all(paginas.map(buscarEmPagina));
        const todosProdutos = listas.flat();

        const palavras = normalizar(termo).split(/\s+/).filter(Boolean);

        const encontrados = todosProdutos.filter(produto => {
            const nome = normalizar(
                produto.querySelector("h3")?.textContent || ""
            );

            return palavras.every(palavra => nome.includes(palavra));
        });

        resultadosPesquisa.innerHTML = "";

        encontrados.forEach(produto => {
            resultadosPesquisa.appendChild(produto.cloneNode(true));
        });

        mensagemSemResultados.style.display =
            encontrados.length === 0 ? "block" : "none";
    }

    carregarPesquisa();
}