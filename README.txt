# Web Crawler com Puppeteer

Solução em Node.js usando Puppeteer para extrair, baixar e unificar arquivos de uma página web.

## 🚀 Funcionalidades

- **Extração com Puppeteer**: Navegação real em página web com suporte a JavaScript
- **Download Resiliente**: Continua mesmo com falhas individuais
- **Unificação Inteligente**: Cria ZIP organizado com metadados
- **API RESTful**: Endpoints bem documentados
- **Interface Web**: Dashboard para controle visual

## 📋 Pré-requisitos

- Node.js 16.x ou superior
- NPM ou Yarn
- 1GB de RAM livre (para Puppeteer)

## 🔧 Instalação

```bash
# Clone o repositório
git clone git@github.com:Jlsacramento/scraper-processo-rapido.git
cd scraper-processo-rapido

# Instale as dependências
npm install
```

## 🏃‍♂️ Execução

### Modo desenvolvimento (com recarga automática):
```bash
npm run dev
```

### Modo produção:
```bash
npm start
```

A aplicação estará disponível em `http://localhost:3000`

## 📡 Endpoints da API

### `GET /process`
**Inicia processamento** - Extrai, baixa e unifica arquivos.

**Resposta:**
```json
{
  "success": true,
  "message": "Processamento será feito em background, verifique os locais dos arquivos.",
}
```

### `GET /download`
**Baixa arquivo ZIP** - Download do arquivo unificado.

## 🏗️ Arquitetura

### Módulos Principais:

1. **Controller** (src/app/controllers/ScrapingController.js)
    - Receber requisições HTTP
    - Validar dados de entrada
    - Chamar a camada de lógica (Facade)
    - Retornar respostas apropriadas (sucesso/erro)

2. **Facade** (src/app/facades/ScrapingFacade.js)
    - Processamento de dados
    - Integração entre diferentes helpers
    - Aplicação de regras de negócio
    - Tratamento de erros específicos do domínio

3. **Helpers & Utils**
    - Helpers: Funções especializadas que auxiliam em tarefas específicas
    - Utils: Funções utilitárias genéricas e reutilizáveis

4. **Scraping** (`src/app/helpers/scraping.js`)
   - Usa Puppeteer para navegação real
   - Extrai links com suporte a JavaScript dinâmico
   - Tratamento robusto de erros

5. **Downloader** (`src/app/helpers/downloader.js`)
   - Download assíncrono com paralelismo controlado

6. **Unifier** (`src/app/helpers/unifier.js`)
   - Cria ZIP organizado com prefixos numéricos
   - Compressão otimizada

7. **Server** (`src/api/server.js`)
   - API RESTful

### Exemplo de Fluxo
```
Requisição HTTP → Rota → Controller → Facade → (Helpers/Utils) → Resposta
```

## 🔒 Tratamento de Erros

- **Timeout configurável**: 10 segundos para requisições
- **Processamento contínuo**: Continua mesmo com falhas individuais
- **Logs detalhados**: Console

## ⚙️ Configuração

Edite `src/config/constants.js`:

```javascript
export const TARGET_URL = "https://omnissolucoes.com/teste3/";
export const DOWNLOAD_DIR = "./downloads";
export const OUTPUT_DIR = "./public";
export const OUTPUT_FILE = "arquivos_unificados.zip";
export const REQUEST_TIMEOUT = 10000; // 10 segundos
```

## 🧪 Testando

1. **Depois da aplicação iniciada**:

2. **Acesse o endpoint**:
```
http://localhost:3000/process
```
(Existe o contrato de api na raiz do projeto em /restClient)

3. **Verifique os arquivos na raiz do projeto**

4. **Baixe o arquivo ZIP quando pronto**

## 📁 Estrutura de Arquivos

```
projeto/
├─src/
├──├── app
│   ├── config/constants.js     # Configurações
│   ├── controllers/ScrapingController.js   # Interface com as rotas
│   ├── facades/ScrapingFacade.js   # Lógica
│   ├── helpers/
│   │   ├── scraping.js        # Puppeteer scraping
│   │   ├── downloader.js      # Gerenciamento de downloads
│   │   └── unifier.js         # Criação do ZIP
│   ├── utils/logger.js   # Utilitário de log
├──├── server
│   ├── index.js      # Instância da API
│   ├── routes.js     # Rotas
│   ├── server.js     # API HTTP + Configurações Servidor
├─ downloads/                 # Arquivos baixados (temporário)
├─ public/                   # Arquivo ZIP final
└── README.md
```