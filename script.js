let carregando = false;
let botao = document.querySelector(".botao-gerar")
let loading = document.querySelector(".loading")
let blocoCodigo = document.querySelector(".bloco-codigo")

// AVISO: Em projetos reais, evite deixar sua chave exposta aqui!
let chave = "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"
let endereco = "https://api.groq.com/openai/v1/chat/completions"

const somClique = document.querySelector("#som-clique");
const somSucesso = document.querySelector("#som-sucesso");

async function gerarCodigo() {
  
let textarea = document.querySelector(".caixa-texto");
let textoUsuario = textarea.value;

if (textoUsuario.trim() === "") {
  alert("Digite uma dúvida sobre Pokémon GO primeiro!");
  return;
}

// limpa o campo
textarea.value = "";
textarea.focus();

  // --- SOM DE CLIQUE ADICIONADO AQUI ---
  somClique.play();

  // Mostra o loading usando flex (para o ícone ficar ao lado do texto)
  loading.style.display = "flex"
  blocoCodigo.classList.remove("ativo")
  blocoCodigo.innerHTML = ""

  try {
    let resposta = await fetch(endereco, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + chave
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          {
            role: "system",
            content: "Responda sempre em HTML usando h3, h4, p, ul e li. Seja claro, bonito e organizado. Você é um especialista e jogador profissional de Pokemon GO, sabendo as melhores combinações, técnicas, IVS, Ataques dos Pokemons e quais utilizar. Você sempre tem que estar atualizado sobre o jogo, pegar informações da ultima temporada e atualização para não cometer erros de indicar, explicar ou ensinar coisas ultrapassadas. Baseie-se sobre o Meta Game, sempre. Não responda nada que fuja do assunto de pokemon go, você só é programado para responder coisas relacionadas ao jogo. Responda somente sendo objetivo e claro, fazendo o jogador tomar apenas ótimas decisões. Siga EXATAMENTE o que o algo pedir. NUNCA use crases, markdown. Deixe o texto bem formatado, com paragrafos, titulos e linhas e use emojis ou emoticons."
          },
          {
            role: "user",
            content: textoUsuario
          }
        ]
      })
    })

    // --- SOM DE SUCESSO ADICIONADO AQUI ---
    somSucesso.play();
    document.querySelector(".img-pokebola").classList.add("captura-sucesso");

    // Remove o brilho após 2 segundos para poder repetir depois
    setTimeout(() => {
      document.querySelector(".img-pokebola").classList.remove("captura-sucesso");
    }, 2000);

    let dados = await resposta.json()
    let resultado = dados.choices[0].message.content

    // Esconde o loading
    loading.style.display = "none"

    // Insere o resultado e adiciona a classe que faz a animação de aparecer
    blocoCodigo.innerHTML = resultado
    blocoCodigo.classList.add("ativo")

  } catch (erro) {
    loading.style.display = "none"
    alert("Ocorreu um erro ao buscar os dados. O servidor da equipe Rocket pode ter interceptado a mensagem!");
  }
}

document.querySelector(".caixa-texto").focus();
botao.addEventListener("click", gerarCodigo)

let textarea = document.querySelector(".caixa-texto");

textarea.addEventListener("keydown", function (event) {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault(); // impede quebra de linha
    gerarCodigo(); // chama tua função
  }
});

// --- LÓGICA DE NOTÍCIAS ---
async function carregarNoticias() {
    const newsContainer = document.getElementById('news-list');
    const rssUrl = "https://pokemongohub.net/feed/";
    const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}`;

    try {
        const res = await fetch(apiUrl);
        const data = await res.json();

        if (data.status === 'ok') {
            newsContainer.innerHTML = '';
            // Pega as 5 últimas notícias
            data.items.slice(0, 5).forEach(item => {
                const dataFormatada = new Date(item.pubDate).toLocaleDateString('pt-BR');
                newsContainer.innerHTML += `
                    <a href="${item.link}" target="_blank" class="news-item">
                        <div class="news-title">${item.title}</div>
                        <div class="news-date">${dataFormatada}</div>
                    </a>
                `;
            });
        }
    } catch (error) {
        newsContainer.innerHTML = '<div class="news-date">Erro ao conectar com a rede.</div>';
    }
}

// Inicia as notícias junto com o resto do site
document.addEventListener("DOMContentLoaded", () => {
    carregarNoticias();
});

// --- DADOS INICIAIS (TODOS COM 0 VOTOS) ---
let pollData = [
    { estado: "AC", votos: 0 }, { estado: "AL", votos: 0 }, { estado: "AP", votos: 0 },
    { estado: "AM", votos: 0 }, { estado: "BA", votos: 0 }, { estado: "CE", votos: 0 },
    { estado: "DF", votos: 0 }, { estado: "ES", votos: 0 }, { estado: "GO", votos: 0 },
    { estado: "MA", votos: 0 }, { estado: "MT", votos: 0 }, { estado: "MS", votos: 0 },
    { estado: "MG", votos: 0 }, { estado: "PA", votos: 0 }, { estado: "PB", votos: 0 },
    { estado: "PR", votos: 0 }, { estado: "PE", votos: 0 }, { estado: "PI", votos: 0 },
    { estado: "RJ", votos: 0 }, { estado: "RN", votos: 0 }, { estado: "RS", votos: 0 },
    { estado: "RO", votos: 0 }, { estado: "RR", votos: 0 }, { estado: "SC", votos: 0 },
    { estado: "SP", votos: 0 }, { estado: "SE", votos: 0 }, { estado: "TO", votos: 0 }
];

function renderPoll(votedState = null) {
    const pollList = document.getElementById('poll-list');
    if(!pollList) return;

    const totalVotos = pollData.reduce((acc, curr) => acc + curr.votos, 0);

    // Lógica de Ordenação:
    // Se ninguém votou, mantém Alfabética. Se houver votos, vira Ranking.
    if (totalVotos > 0) {
        pollData.sort((a, b) => b.votos - a.votos || a.estado.localeCompare(b.estado));
    } else {
        pollData.sort((a, b) => a.estado.localeCompare(b.estado));
    }

    pollList.innerHTML = '';
    pollData.forEach(item => {
        const porcentagem = totalVotos > 0 ? Math.round((item.votos / totalVotos) * 100) : 0;
        const isSelected = item.estado === votedState;

        pollList.innerHTML += `
            <div class="poll-item ${isSelected ? 'selected-state' : ''}" onclick="vote('${item.estado}')">
                <div class="poll-info">
                    <span>${item.estado}</span>
                    <span>${votedState ? porcentagem + '%' : ''}</span>
                </div>
                <div class="bar-bg">
                    <div class="bar-fill" style="width: ${votedState ? porcentagem : 0}%"></div>
                </div>
            </div>
        `;
    });

    if (votedState) {
        document.getElementById('poll-content').classList.add('voted');
    }
}

function vote(estado) {
    if (localStorage.getItem('pogo_poll_voted')) return;
    
    // Toca o som de clique que você já tem no projeto
    if(typeof somClique !== 'undefined') somClique.play(); 
    
    const item = pollData.find(d => d.estado === estado);
    if(item) item.votos++;
    
    localStorage.setItem('pogo_poll_voted', estado);
    renderPoll(estado);
}

// Inicialização ao carregar a página
document.addEventListener("DOMContentLoaded", () => {
    const jaVotou = localStorage.getItem('pogo_poll_voted');
    
    // Se o usuário já votou antes, simulamos 1 voto no estado dele para a barra aparecer
    if(jaVotou) {
        const item = pollData.find(d => d.estado === jaVotou);
        if(item) item.votos = 1; 
    }
    
    renderPoll(jaVotou);
});