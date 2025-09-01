// --- Selecionando os elementos do HTML que vamos manipular ---
const cepInput = document.getElementById('cepInput');
const municipioSelect = document.getElementById('municipioSelect');
const validarBtn = document.getElementById('validarBtn');
const resultadoEl = document.getElementById('resultado');

// Variável para armazenar os dados processados do CSV
let dadosMunicipios = {};

/**
 * Função principal que inicia a aplicação.
 * Ela vai buscar o CSV, processá-lo e preparar a página.
 */
async function inicializarApp() {
    try {
        // 1. Buscar o arquivo CEP.csv
        const resposta = await fetch('CEP.csv');
        const textoCsv = await resposta.text();

        // 2. Processar o texto do CSV para uma estrutura utilizável
        dadosMunicipios = processarCSV(textoCsv);

        // 3. Popular o dropdown de municípios
        popularMunicipios();

        // 4. Adicionar o evento de clique ao botão de validar
        validarBtn.addEventListener('click', validarCEP);
        
        // NOVO: Adicionar o evento de input para a máscara do CEP
        cepInput.addEventListener('input', aplicarMascaraCEP);

    } catch (erro) {
        console.error("Erro ao carregar ou processar o arquivo CSV:", erro);
        resultadoEl.textContent = "Não foi possível carregar os dados dos CEPs. Verifique se o arquivo 'CEP.csv' está na pasta correta.";
        resultadoEl.classList.add('erro');
    }
}

/**
 * NOVO: Função que aplica a máscara de CEP (XXXXX-XXX) ao campo de input.
 * Ela é chamada toda vez que o usuário digita algo no campo.
 */
function aplicarMascaraCEP(event) {
    // Pega o valor atual do campo, removendo tudo que não for número
    let valor = event.target.value.replace(/\D/g, '');

    // Se o valor tiver mais de 5 dígitos, aplica a máscara
    if (valor.length > 5) {
        // Insere um hífen após o 5º dígito. A expressão regular /^(\d{5})(\d)/
        // captura os primeiros 5 dígitos no grupo 1 ($1) e o restante no grupo 2 ($2),
        // e remonta a string com o hífen no meio.
        valor = valor.replace(/^(\d{5})(\d)/, '$1-$2');
    }
    
    // Atualiza o valor do campo com a máscara aplicada
    event.target.value = valor;
}

/**
 * Formata um CEP de 8 dígitos (ex: "57010000") para o formato com hífen (ex: "57010-000").
 */
function formatarCEP(cepString) {
    const cepLimpo = cepString.padStart(8, '0');
    return `${cepLimpo.substring(0, 5)}-${cepLimpo.substring(5)}`;
}

/**
 * Processa o texto do CSV e agrupa os CEPs por município.
 */
function processarCSV(textoCsv) {
    const dadosAgrupados = {};
    const linhas = textoCsv.trim().split('\n');
    const linhasDeDados = linhas.slice(1);

    linhasDeDados.forEach(linha => {
        const colunas = linha.split(';');
        if (colunas.length < 3) return;

        const cepOriginal = colunas[0].trim();
        const nomeMunicipio = colunas[2].trim();

        if (!nomeMunicipio || !cepOriginal) return;
        
        const cepFormatado = formatarCEP(cepOriginal);

        if (!dadosAgrupados[nomeMunicipio]) {
            dadosAgrupados[nomeMunicipio] = {
                cepsValidos: [],
                cepExemploValido: cepFormatado
            };
        }
        dadosAgrupados[nomeMunicipio].cepsValidos.push(cepFormatado);
    });

    return dadosAgrupados;
}


/**
 * Função para popular a lista de municípios no HTML.
 */
function popularMunicipios() {
    const nomesDosMunicipios = Object.keys(dadosMunicipios).sort();
    
    nomesDosMunicipios.forEach(nome => {
        const option = document.createElement('option');
        option.value = nome;
        option.textContent = nome;
        municipioSelect.appendChild(option);
    });
}

/**
 * Função que realiza a validação do CEP.
 */
function validarCEP() {
    const cepDigitado = cepInput.value.trim();
    const municipioSelecionadoNome = municipioSelect.value;

    resultadoEl.textContent = '';
    resultadoEl.className = '';

    if (!cepDigitado || !municipioSelecionadoNome) {
        resultadoEl.textContent = "Por favor, preencha todos os campos.";
        resultadoEl.classList.add('erro');
        return;
    }
    
    // Adicionamos uma validação de formato do CEP digitado
    if (cepDigitado.length !== 9) {
        resultadoEl.textContent = "Formato de CEP inválido. Use XXXXX-XXX.";
        resultadoEl.classList.add('erro');
        return;
    }

    const municipioDados = dadosMunicipios[municipioSelecionadoNome];

    if (municipioDados) {
        if (municipioDados.cepsValidos.includes(cepDigitado)) {
            resultadoEl.textContent = "CEP válido para o município selecionado!";
            resultadoEl.classList.add('sucesso');
        } else {
            resultadoEl.textContent = `CEP inválido para ${municipioSelecionadoNome}. Um CEP compatível é: ${municipioDados.cepExemploValido}`;
            resultadoEl.classList.add('erro');
        }
    }
}

// --- Inicialização da Aplicação ---
inicializarApp();