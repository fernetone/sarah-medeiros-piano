# Sarah Medeiros — Professora de piano

Site institucional para apresentar aulas particulares de piano em Curitiba e online, com identidade visual própria e um piano interativo no navegador.

**[Visitar o site](https://sarahmedeiros.live/)** · [Autoria e direitos](DIREITOS.md) · [Privacidade e segurança](SECURITY.md)

![Imagem de apresentação do site Sarah Medeiros](site/assets/piano-1280.webp)

## Objetivo

Apresentar a proposta de ensino, explicar as modalidades de aula e facilitar o contato com a professora em uma experiência visual consistente e acessível.

A implementação usa uma interface estática: o conteúdo é servido pelo Nginx e as interações acontecem no navegador. O agendamento e o atendimento são conduzidos pelo canal profissional de WhatsApp.

## Autoria e participação

**Fernanda Barros** é responsável pela criação do projeto do zero: concepção do site, identidade visual e logotipo, organização do conteúdo, interface, desenvolvimento, piano interativo, SEO técnico e preparação da publicação.

O processo utilizou ferramentas de inteligência artificial e pesquisa de referências como apoio ao desenvolvimento. A direção criativa, as decisões de implementação e a revisão das soluções são da autora. A participação integral no projeto não implica autoria de bibliotecas, fontes ou amostras de áudio de terceiros, cujos créditos são preservados.

Sarah Medeiros é a profissional representada pelo site e a titular da marca profissional apresentada.

## Funcionalidades

- Apresentação das aulas e da proposta de ensino.
- Interface responsiva e identidade visual personalizada.
- Piano interativo com áudio no navegador.
- Contato direto pelo WhatsApp profissional.
- Metadados de compartilhamento, dados estruturados, sitemap e robots.txt.
- Google Analytics opcional, carregado após consentimento.
- Recusa e revogação da medição pelos controles de privacidade.

## Tecnologias

| Área | Recursos |
| --- | --- |
| Interface | HTML, CSS e JavaScript |
| Áudio | Interação e reprodução no navegador; origem das amostras documentada |
| Servidor local | Nginx em Docker Compose |
| Presença digital | SEO técnico e integração de analytics com consentimento |

## Executar localmente

Requisito: Docker Desktop com contêineres Linux e Compose v2.

No PowerShell, a partir da raiz do projeto:

```powershell
$env:PIANO_BIND_IP = "127.0.0.1"
docker compose up -d
docker compose ps
```

Abra http://127.0.0.1:8187/.

A variável define o acesso somente pelo computador local sem modificar o Compose usado em uma instalação existente. A porta pode ser personalizada com `PIANO_PORT`.

Para validar a configuração e os arquivos JavaScript:

```powershell
docker compose config --quiet
node --check site/analytics.js
node --check site/pagina.js
node --check site/piano.js
```

O pipeline da aba **Actions** valida a configuração, a sintaxe dos scripts e o atendimento HTTP em um ambiente isolado. A verificação de áudio e interação visual também exige abrir o site em um navegador.

## Estrutura

| Caminho | Responsabilidade |
| --- | --- |
| `site/index.html` | Conteúdo, navegação e metadados |
| `site/estudio.css` | Apresentação visual |
| `site/pagina.js` | Interações da página |
| `site/piano.js` | Piano interativo |
| `site/analytics.js` | Consentimento e analytics |
| `site/assets/` | Identidade visual, imagens, fontes e áudio |
| `nginx-piano.conf` | Configuração do servidor |
| `compose.yaml` | Execução em contêiner |

## Privacidade, créditos e direitos

O código não inclui um cadastro de alunos. O telefone exibido destina-se ao contato profissional. Não use conversas, dados de alunos ou documentos pessoais como exemplos de funcionamento.

A origem das amostras do piano e sua licença estão em [ORIGEM.txt](site/assets/audio/ORIGEM.txt). As fontes preservam os avisos existentes em `site/assets/fontes/`.

A marca e os materiais autorais têm direitos reservados; a consulta pública do código para avaliação profissional não concede licença geral de reutilização. Consulte [DIREITOS.md](DIREITOS.md).

Um ZIP antigo duplicado foi retirado da versão principal na preparação do portfólio. O histórico Git permanece preservado.
