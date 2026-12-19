# Catálogo de produtos

Cadastro de produtos com menu lateral e uma página para cada ação: listar, criar, editar e excluir.

**[Abrir o site](https://guifami.github.io/product-catalog-web/)**

![Lista de produtos com menu lateral azul, no computador e no celular](docs/screen.jpg)

- Cada ação tem o próprio endereço, então dá para voltar, recarregar e guardar o link.
- Avisos de sucesso e de erro depois de cada gravação.
- No celular, o menu lateral vira uma barra no topo.

## Arquitetura

```mermaid
flowchart LR
    Tela[App e pages] --> Porta[["ports/ProductRepository"]]
    Porta -.no site publicado.-> Navegador[BrowserProductRepository]
    Porta -.no Docker.-> Http[HttpProductRepository]
    Navegador --> Local[(localStorage)]
    Http -->|/api| Nginx[nginx] --> Servidor[json-server] --> Banco[(db.json)]
```

A tela não sabe onde os produtos ficam. No site publicado eles ficam no navegador de quem visita, e no Docker a mesma tela fala com uma API REST.

| Pasta | Conteúdo |
|---|---|
| `domain` | O produto |
| `ports` | `ProductRepository`, o contrato de leitura e gravação |
| `infrastructure` | Implementações com o navegador e com HTTP |
| `pages` | Início, lista, formulário e exclusão |
| `ui` | Avisos na tela |

## Tecnologias

| Tecnologia | Uso |
|---|---|
| Angular 21 | Componentes standalone, signals e detecção de mudanças sem Zone.js |
| Angular Router | Uma rota para cada ação, carregada sob demanda |
| Angular Material | Tabela, menu e formulários |
| json-server | API REST com os dados de `db.json` |
| Vitest | Testes de unidade e de tela |
| Docker e nginx | Build e entrega da página |
| GitHub Actions | Testes, build e publicação |

## Rodar

Com Docker:

```bash
docker compose up --build
```

Abra http://localhost:8080.

Sem Docker, com Node 24:

```bash
npm ci
npm start
```

Abra http://localhost:4200.

Assim os produtos ficam no navegador. Para usar a API também no desenvolvimento, rode cada comando em um terminal:

```bash
npm run api
```

```bash
npm run start:api
```

## Testes

```bash
npm run test:ci
```

O comando falha se a cobertura ficar abaixo de 100% em instruções, ramos, funções ou linhas.

