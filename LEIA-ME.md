# Sarah Medeiros — site para Docker

O projeto é composto por HTML, CSS, JavaScript e arquivos locais em `site/`. O Docker Compose sobe o Nginx, com a configuração em `nginx-piano.conf`.

## Subir no Windows

1. Extraia o ZIP inteiro e abra a pasta `Sarah_Medeiros_Piano` que contém o arquivo `compose.yaml`.
2. Abra o Docker Desktop e aguarde o Docker iniciar.
3. Abra o PowerShell nessa pasta e execute:

   ```powershell
   docker compose up -d --wait
   docker compose ps
   ```

4. No próprio computador, abra [http://localhost:8187](http://localhost:8187). Em outro aparelho na mesma rede, abra `http://IP-DO-COMPUTADOR:8187`. Use `ipconfig` no PowerShell para encontrar o endereço IPv4 do adaptador Wi-Fi ou Ethernet.

O primeiro uso pode baixar a imagem `nginx:stable-alpine`. Depois, as páginas, o vídeo, os logos, as fontes e o teclado são servidos localmente. Os links de contato abrem o WhatsApp.

## Atualizar ou testar outra cópia

Se o site já estiver rodando nesse computador e você quiser atualizar essa instalação, use a mesma pasta do Compose e mantenha uma cópia antes de substituir os arquivos pelos do novo ZIP. Na pasta, rode novamente `docker compose up -d --wait`. Para testar outra cópia em paralelo, abra o PowerShell nela e use outro nome de projeto e outra porta:

```powershell
$env:PIANO_PORT = '8188'
docker compose -p sarah-piano-teste up -d --wait
```

A cópia de teste abre em [http://localhost:8188](http://localhost:8188). Para encerrar a cópia de teste, use `docker compose -p sarah-piano-teste down` na mesma pasta. Para encerrar o site principal, use `docker compose down` na pasta principal.

## Editar manualmente

| O que editar | Onde |
| --- | --- |
| Textos, seções e links de WhatsApp | `site/index.html` |
| Cores, fontes, tipografia e layout | `site/estudio.css` |
| Enquadramento do vídeo e posição dos botões sobre a pintura | `site/abertura.css` |
| Logo do cabeçalho, flor de lótus e ícones | `site/assets/marca/` |
| Imagens e vídeo do piano | `site/assets/` |
| Teclas, atalhos e frase de demonstração | `site/piano.js` |

Abra a pasta em um editor de código, salve os arquivos e atualize a página no navegador. O Docker lê a pasta `site/` diretamente. Se uma mudança de estilo ficar em cache, use Ctrl+F5 no Windows ou altere o número após `?v=` no link correspondente em `index.html`.

O cabeçalho usa a assinatura horizontal clássica da identidade visual. Até 720 px, o navegador escolhe a assinatura horizontal compacta. Os arquivos do rodapé e da aba usam a lótus sólida da marca. As fontes locais EB Garamond e Lato acompanham as licenças em `site/assets/fontes/`. A versão web de Lato aparece no CSS como `Estudio Sans`.
