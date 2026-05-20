# Análise e Consumo de API REST — OpenWeather API

Este repositório foi desenvolvido como parte de um trabalho acadêmico focado na investigação, consumo e análise arquitetural de uma API pública que segue os padrões arquiteturais REST, utilizando documentação OpenAPI/Swagger.

A implementação prática foi construída em **JavaScript (Node.js)** utilizando a **Fetch API nativa** (disponível a partir do Node.js 18), eliminando a necessidade de dependências externas e demonstrando o controle manual do ciclo de vida das requisições e tratamento de erros HTTP.

---

## 1. Análise Arquitetural da API

### Propósito da API
A **OpenWeather API** tem como objetivo fornecer dados meteorológicos globais em tempo real, previsões climáticas, dados históricos e mapas climáticos. O ecossistema é amplamente utilizado por aplicativos de logística, agricultura, turismo e painéis de monitoramento climático.

### Base URL
A URL base utilizada para as requisições de dados climáticos é:

```http
[https://api.openweathermap.org](https://api.openweathermap.org)

```

### Principais Endpoints

* `GET /data/2.5/weather` — Retorna as condições climáticas atuais de uma localização geográfica específica (baseada em nome da cidade, ID da cidade, coordenadas geográficas ou código postal).
* `GET /data/2.5/forecast` — Retorna a previsão do tempo para os próximos 5 dias, estruturada em blocos de 3 horas.

### Autenticação e Segurança

* **Possui Autenticação?** Sim, obrigatória para qualquer chamada aos endpoints.
* **Tipo de Autenticação:** API Key (Chave de API alfanumérica individual).
* **Mecanismo de Envio:** Via **Query Parameter** (String de consulta na URL), utilizando a chave `appid`.
* *Discussão Técnica de Segurança:* O envio de chaves de autenticação via Query Parameters (`?appid=...`) é comum em APIs de consulta pública devido à simplicidade de integração. Contudo, do ponto de vista de arquitetura de segurança rigorosa, essa abordagem possui desvantagens em relação ao uso de *Headers HTTP* (como `Authorization: Bearer <token>`). Parâmetros de URL costumam ficar registrados em texto claro nos históricos do navegador, arquivos de log de servidores proxy e servidores de aplicação, o que aumenta a superfície de exposição do token caso os logs não sejam devidamente protegidos.

### Versionamento

* **A API possui versão?** Sim.
* **Tratamento do Versionamento:** O versionamento é feito de forma explícita **via URI (Path)**.
* *Análise:* Observando o caminho `/data/2.5/weather`, o segmento `2.5` indica a versão atual da API. Essa estratégia de versionamento garante que quaisquer alterações que quebrem a compatibilidade com versões anteriores (*Breaking Changes*) sejam isoladas em uma nova rota (ex: `/data/3.0/`), permitindo que aplicações legadas continuem funcionando sem interrupções.

### HATEOAS (Hypermedia as the Engine of Application State)

* **A API utiliza HATEOAS?** Não.
* *Análise:* HATEOAS representa o Nível 3 (o mais alto) do Modelo de Maturidade de Richardson para APIs RESTful. Em uma API com HATEOAS, a resposta JSON forneceria links hipermídia dinâmicos indicando quais ações o cliente poderia realizar a partir daquele estado atual (como um link para consultar a previsão dos próximos dias daquela mesma cidade). A OpenWeather adota uma abordagem puramente pragmática orientada a dados (Nível 2 de Maturidade), focando em entregar a carga útil (*payload*) estruturada sem os metadados de navegação.

### Tipo de Resposta e Content Negotiation

* **Tipo Padrão:** **JSON** (JavaScript Object Notation), alinhado com as práticas modernas de mercado pela leveza e facilidade de parsing.
* **Suporte a Outros Formatos:** A API possui um mecanismo de *Content Negotiation* controlado via parâmetro na URL (`&mode=xml` ou `&mode=html`), permitindo que o mesmo endpoint retorne dados estruturados em XML ou páginas HTML pré-renderizadas se explicitamente solicitado pelo cliente.

---

## 2. Estrutura do Objeto Retornado (JSON)

Ao efetuar uma requisição com parâmetros completos para o endpoint `/weather`, a API retorna um objeto estruturado em blocos lógicos bem definidos. Abaixo está um exemplo real e a análise de seus principais nós de dados:

```json
{
  "coord": {
    "lon": -51.1506,
    "lat": -27.0083
  },
  "weather": [
    {
      "id": 800,
      "main": "Clear",
      "description": "céu limpo",
      "icon": "01d"
    }
  ],
  "base": "stations",
  "main": {
    "temp": 22.45,
    "feels_like": 22.25,
    "temp_min": 22.45,
    "temp_max": 24.12,
    "pressure": 1016,
    "humidity": 60
  },
  "visibility": 10000,
  "wind": {
    "speed": 3.09,
    "deg": 40
  },
  "clouds": {
    "all": 0
  },
  "dt": 1716205620,
  "sys": {
    "type": 1,
    "id": 8393,
    "country": "BR",
    "sunrise": 1716199420,
    "sunset": 1716238240
  },
  "timezone": -10800,
  "id": 3445036,
  "name": "Videira",
  "cod": 200
}

```

### Análise dos Campos Principais:

* `coord`: Contém as coordenadas geográficas (longitude e latitude) validadas pelo backend para a localidade consultada.
* `weather`: Um *array* de objetos. É modelado como array porque uma mesma localização pode apresentar múltiplos fenômenos climáticos simultâneos (ex: chuva leve e névoa). Contém a descrição textual e o código do ícone para interface gráfica.
* `main`: Bloco que agrupa as métricas quantitativas principais (temperatura, sensação térmica, pressões atmosféricas e umidade).
* `wind` e `clouds`: Separação de responsabilidades para dados dinâmicos de velocidade/direção do vento e percentual de cobertura de nuvens.
* `dt`: Timestamp (Unix Epoch Time) que reflete o momento exato da coleta daqueles dados pelos sensores.
* `sys`: Metadados geopolíticos, incluindo o código do país (`BR`) e os horários de nascer e pôr do sol convertidos em timestamp UTC.
* `cod`: Código de status interno da aplicação. Espelha o Status HTTP da camada de transporte (200 OK), permitindo validação direta no corpo da mensagem.

---

## 3. Demonstração Prática e Implementação

O arquivo `index.js` contém a implementação de duas rotas de consumo utilizando o método `GET` para demonstrar variações de parâmetros e formatação de dados.

### Tratamento de Erros e a Fetch API Nativa

Diferente de bibliotecas como o *Axios*, a Fetch API do Node.js não rejeita a Promise (não cai no bloco `catch`) em caso de códigos de erro HTTP como **404 Not Found** ou **401 Unauthorized**. Ela apenas falha se houver um erro de rede ou se o servidor estiver inacessível.
Por isso, a implementação trata explicitamente a propriedade `response.ok`:

```javascript
if (!response.ok) {
    throw new Error(`Erro HTTP: ${response.status} - ${response.statusText}`);
}

```

Caso as credenciais (`appid`) estejam incorretas, expiradas ou ausentes, a API abortará a requisição devolvendo o Status **HTTP 401 Unauthorized**, que é capturado e exibido de forma limpa no console.

### Requisições Implementadas no Código

1. **Requisição GET Simples (`getClimaSimples`)**: Realiza uma busca passando apenas os parâmetros obrigatórios (`q` para a cidade e `appid` para autenticação). Demonstra como a API se comporta por padrão: devolvendo textos em inglês e dados de temperatura na unidade científica **Kelvin**.
2. **Requisição GET com Parâmetros (`getClimaComParametros`)**: Utiliza parâmetros adicionais de formatação via query string:
* `units=metric`: Altera a unidade de medida de Kelvin para graus **Celsius**.
* `lang=pt_br`: Modifica o idioma de retorno da descrição do clima para **Português Brasileiro**.

---

## 4. Justificativa de Escopo (Métodos Opcionais: POST, PUT, DELETE)

O escopo prático deste projeto limitou-se estritamente ao método **GET**. Esta é uma decisão de design ditada pela natureza do domínio de negócios e pelas regras de acesso da API escolhida:

A OpenWeather API funciona sob um modelo de arquitetura **Read-Only (Somente Leitura)** para seus consumidores externos públicos. O serviço atua como um provedor centralizado de dados meteorológicos factuais coletados por satélites e estações meteorológicas privadas. Permitir operações de mutação de estado como `POST` (criar uma nova condição climática), `PUT` (atualizar a temperatura de uma cidade) ou `DELETE` (apagar os registros de uma localidade) violaria a consistência e a integridade dos dados públicos. Operações de escrita são restritas estritamente a sistemas automatizados internos da própria infraestrutura da OpenWeather ou parceiros de hardware IoT homologados.

---

## 5. Como Executar o Projeto

### Pré-requisitos

* **Node.js** instalado na máquina (Versão **18.0.0** ou superior).

### Instalação e Execução

1. Clone este repositório para sua máquina local.
2. Certifique-se de que não há necessidade de executar `npm install`, já que o projeto utiliza módulos e métodos nativos do ecossistema Node.js.
3. Abra o arquivo `index.js` e substitua o valor da constante `API_KEY` pela sua chave gerada no painel da OpenWeather:

```javascript
const API_KEY = 'SUA_CHAVE_AQUI';

```


4. Execute o script através do terminal:
```bash
node index.js

```