// Insira a sua chave gerada no site da OpenWeather aqui
const API_KEY = process.env.API_KEY;
// A partir do Node.js versão 20.6.0, o Node passou a ler arquivos .env nativamente, sem precisar de bibliotecas.
// Para rodar seu projeto lendo o .env, basta executar no terminal passando a flag --env-file (node --env-file=.env index.js)
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

/**
 * Requisito: 1 requisição GET simples
 * Demonstra a chamada mais básica possível, enviando apenas a cidade e a autenticação.
 */
async function getClimaSimples(cidade) {
    console.log(`\n--- 1. Buscando clima simples para: ${cidade} ---`);
    
    // A autenticação é obrigatória via Query Parameter (appid)
    const url = `${BASE_URL}/weather?q=${cidade}&appid=${API_KEY}`;
    
    try {
        const response = await fetch(url);
        
        // O fetch nativo não lança erros automaticamente para status HTTP 4xx ou 5xx.
        // É necessário verificar a propriedade response.ok.
        if (!response.ok) {
            throw new Error(`Erro HTTP: ${response.status} - ${response.statusText}`);
        }
        
        const data = await response.json();
        
        console.log(`Status da Requisição: ${response.status}`);
        // Retorna em Kelvin por padrão
        console.log(`Temperatura bruta (Kelvin): ${data.main.temp}`); 
        console.log(`Clima (Inglês): ${data.weather[0].main}`);
        
    } catch (error) {
        console.error("Erro na requisição simples:", error.message);
    }
}

/**
 * Requisito: 1 requisição com parâmetros adicionais
 * Demonstra o uso de queries para formatação de unidades e internacionalização (i18n).
 */
async function getClimaComParametros(cidade) {
    console.log(`\n--- 2. Buscando clima com parâmetros detalhados para: ${cidade} ---`);
    
    // Adicionando parâmetros:
    // units=metric -> Converte a temperatura de Kelvin para Celsius
    // lang=pt_br -> Traduz a descrição do clima para Português
    const url = `${BASE_URL}/weather?q=${cidade}&appid=${API_KEY}&units=metric&lang=pt_br`;
    
    try {
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error(`Erro HTTP: ${response.status} - ${response.statusText}`);
        }
        
        const data = await response.json();
        
        console.log(`Status da Requisição: ${response.status}`);
        console.log(`Localidade confirmada: ${data.name}, ${data.sys.country}`);
        console.log(`Temperatura: ${data.main.temp}°C`);
        console.log(`Sensação térmica: ${data.main.feels_like}°C`);
        console.log(`Condição atual: ${data.weather[0].description}`);
        console.log(`Umidade do ar: ${data.main.humidity}%`);
        
    } catch (error) {
        console.error("Erro na requisição com parâmetros:", error.message);
    }
}

// Função principal orquestradora para manter a ordem assíncrona
async function executarDemonstracao() {
    if (API_KEY === 'SUA_CHAVE_AQUI') {
        console.warn("AVISO: Você precisa inserir sua API_KEY válida na linha 4 antes de executar.");
        return;
    }

    // Alvo da requisição
    const cidadeAlvo = "Videira,BR";

    // Aguarda a primeira requisição terminar antes de iniciar a segunda
    await getClimaSimples(cidadeAlvo);
    await getClimaComParametros(cidadeAlvo);
    
    console.log("\nDemonstração finalizada.");
}

executarDemonstracao();