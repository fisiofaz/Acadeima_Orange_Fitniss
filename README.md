# Orange Fitness

Website institucional de academia desenvolvido como projeto prático durante a formação em Desenvolvimento Front-End promovida pela Proz.

O **Orange Fitness** simula a presença digital de uma academia, reunindo apresentação institucional, informações sobre instalações e programas de treinamento, conteúdos e recursos para interação com visitantes.

<p align="center">
  <img src="docs/images/Imagem%20do%20projeto.png" alt="Imagem original do projeto Orange Fitness" width="800">
</p>

<p align="center">
  <a href="https://orangefitness.netlify.app/"><strong>Acessar o site publicado</strong></a>
</p>

## Visão geral

O projeto foi desenvolvido para praticar a construção de um website multipágina, aplicando HTML, CSS e JavaScript na estrutura, apresentação visual e interatividade da aplicação.

## Funcionalidades e páginas

- **Página inicial:** apresentação da academia, carrossel de imagens das instalações, horário de funcionamento e mapa de localização.
- **Quem Somos:** conteúdo institucional sobre a academia.
- **Galeria:** apresentação de imagens dos ambientes e atividades.
- **Programas de treinamento:** página dedicada aos programas oferecidos.
- **Blog:** área destinada a conteúdos.
- **Depoimentos:** seção para apresentação de depoimentos.
- **Perguntas frequentes:** seção de dúvidas.
- **Contato:** formulário com validação dos campos.
- **Área de membros e login:** páginas de acesso e informações para membros.
- **Carrinho de compras:** seleção de planos e adicionais, cálculo do total e armazenamento dos itens no navegador.
- **Pagamento:** página demonstrativa relacionada ao fluxo do carrinho.

> **Limitações da demonstração:** o projeto é predominantemente front-end. O formulário de contato não envia dados para um servidor, e o fluxo de pagamento não possui integração real com instituição financeira ou gateway de pagamento.

## Tecnologias e recursos

- **HTML5** — estruturação das páginas.
- **CSS3** — estilos, organização visual e layouts.
- **JavaScript** — interações, validações, navegação e lógica do carrinho.
- **jQuery e Slick Carousel** — carrossel de imagens.
- **Ionicons e Font Awesome** — ícones da interface.
- **LocalStorage** — persistência local dos itens do carrinho no navegador.

## Captura do projeto

A imagem original do projeto foi preservada e está organizada na pasta de documentação:

- `docs/images/Imagem do projeto.png` — imagem de apresentação do Orange Fitness.

Os arquivos visuais utilizados pelo próprio site permanecem em `assets/images/`, mantendo a estrutura necessária para o funcionamento das páginas.

## Organização do projeto

```text
.
├── assets/
│   ├── css/
│   │   └── components/
│   ├── images/
│   ├── js/
│   └── pages/
├── database/
│   └── orange_fitness_schema.sql
├── docs/
│   └── images/
│       └── Imagem do projeto.png
├── index.html
└── README.md
```

- `index.html`: página inicial do website.
- `assets/css/`: folhas de estilo CSS.
- `assets/css/components/`: estilos organizados por componentes e páginas.
- `assets/js/`: scripts JavaScript responsáveis pelas funcionalidades.
- `assets/images/`: imagens e recursos visuais utilizados pelo site.
- `assets/pages/`: páginas internas do website.
- `database/`: esquema SQL do banco de dados, utilizando sintaxe compatível com PostgreSQL.
- `docs/images/`: imagens utilizadas na documentação e apresentação do projeto.

## Como executar localmente

1. Clone o repositório:

   ```bash
   git clone https://github.com/fisiofaz/Acadeima_Orange_Fitniss.git
   ```

2. Acesse a pasta:

   ```bash
   cd Acadeima_Orange_Fitniss
   ```

3. Abra o arquivo `index.html` no navegador ou utilize a extensão **Live Server** no Visual Studio Code.

## Aprendizados

O desenvolvimento deste projeto proporcionou prática em:

- Estruturação de websites com múltiplas páginas.
- Criação de layouts e estilos com HTML e CSS.
- Manipulação do DOM e tratamento de eventos com JavaScript.
- Implementação de formulários e validações no navegador.
- Desenvolvimento de interações para carrinho de compras.
- Integração de bibliotecas externas para recursos visuais e interatividade.

## Autor

**Fábio André Zatta**

- [GitHub](https://github.com/fisiofaz)
- [LinkedIn](https://www.linkedin.com/in/fabiozatta-dweb/)

---

Projeto desenvolvido como atividade prática durante a formação em Desenvolvimento Front-End promovida pela **Proz**.
