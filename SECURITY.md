# Privacidade e segurança

Este repositório apresenta o código do site institucional. Não devem ser adicionados conversas de atendimento, cadastros de alunos, documentos pessoais, contratos, credenciais ou backups de ambiente.

## Execução e publicação

- Para demonstração no próprio computador, defina `PIANO_BIND_IP=127.0.0.1`, conforme o README.
- A configuração padrão do Compose admite outras interfaces de rede. Mantenha o ambiente de demonstração local e escolha deliberadamente qualquer acesso por rede.
- Publique somente o conteúdo estático de `site/` na hospedagem. Arquivos operacionais e segredos não devem fazer parte da pasta pública.
- O site não implementa uma área autenticada de alunos nem armazena um cadastro de atendimento.
- Os contatos pelo WhatsApp seguem para o serviço externo. Não inclua dados de conversas no Git.

## Medição

A integração de analytics é carregada após consentimento, com opções de recusa e revogação. O ID público da propriedade não é uma credencial de administração.

A configuração de fornecedores, o acesso às contas e os materiais apresentados precisam ser revisados pela responsável pelo site. A existência de um banner não certifica, sozinha, conformidade integral com a LGPD.

## Relatar um problema

Utilize o canal profissional da desenvolvedora em [fernandabarros.tech](https://fernandabarros.tech/) para relatar um problema em particular. Não publique dados pessoais ou credenciais em issues.

Se um segredo for exposto, revogue-o ou substitua-o no provedor antes de tratar o histórico. A exclusão de um arquivo da versão atual não elimina cópias anteriores.
