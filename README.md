# SIC - Sistema Integrado de Caronas 🚗

> Uma plataforma desenvolvida para formalizar e gerenciar o serviço de caronas municipais na região de Sobral.

## 💻 Sobre o Projeto
O **SIC (Sistema Integrado de Caronas)** tem como objetivo facilitar, organizar e trazer mais segurança para a dinâmica de caronas locais. A aplicação conecta motoristas e passageiros de forma eficiente, estruturada e voltada para as necessidades da região de Sobral.

### 🛠 Tecnologias Utilizadas
O projeto está sendo construído com as seguintes tecnologias principais:
* **Node.js & Express** - Arquitetura de backend e criação da API.
* **Supabase** - Gerenciamento de banco de dados, autenticação e serviços em nuvem.
* *(Adicione aqui outras tecnologias do frontend, como React ou TypeScript, se aplicável)*

---

## 🚀 Primeiros Passos

Siga as instruções abaixo para configurar o ambiente de desenvolvimento e rodar a aplicação na sua máquina local.

### Pré-requisitos
Antes de começar, você precisará ter instalado em sua máquina:
* [Git](https://git-scm.com/)
* [Node.js](https://nodejs.org/en/) (versão 18+ recomendada)
* Gerenciador de pacotes como `npm` ou `yarn`

### Instalação e Execução

1. **Clone o repositório:**
```bash
   git clone [https://github.com/P4m3l4m4r14/SIC-Back-end.git](https://github.com/P4m3l4m4r14/SIC-Back-end.git)
```
2. **Acesse a pasta do projeto:**
```bash
   cd SIC-Back-end
```
3. **Instale as dependências:**
```bash
   npm install
```
4. **Configure as Variáveis de Ambiente:**
Crie um arquivo .env na raiz do projeto e preencha as variáveis necessárias (como as chaves do Supabase e a porta do Express) usando o arquivo de exemplo como base:
```bash
   cp .env.example .env
```
5. **Inicie o servidor de desenvolvimento:**
```bash
   npm run dev
```
A aplicação agora deve estar rodando localmente (geralmente em http://localhost:3000 ou na porta configurada no seu .env).

### Dicas extras:
* **Preencha os links:** Lembre-se de trocar `SEU_USUARIO` e `NOME_DO_REPOSITORIO` no link do `git clone` pelo URL real do seu GitHub.
* **Scripts do `package.json`:** O comando `npm run dev` pressupõe que você tenha configurado um script "dev" no seu `package.json` (como o `nodemon` ou `tsx` para rodar o Express). Se for diferente, basta ajustar no texto!