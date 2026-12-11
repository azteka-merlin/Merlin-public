# Cadastro Publico E Planos

Este documento registra os contratos que a tela publica precisa preservar. Ele existe para evitar que ajustes visuais alterem billing, licencas ou o fluxo do Launcher.

## Donos De Cada Parte

- `Merlin-public`: apresenta planos em `/download`, coleta dados e chama APIs publicas.
- `Merlin-admin`: configura feature flags e Price IDs; nao serve o site publico.
- `Merlin-api`: valida tier/preco, cria checkout Stripe ou Pix e cria/renova licencas.
- Launcher: aplica a ativacao local; nao decide preco, tier ou checkout.

## Tela De Planos

- A POC em `C:\Users\Usuario\Videos\merlin-planos` e somente referencia visual.
- Os cards pertencem a `/download`; nao criar pagina visual `/checkout`.
- Toda string nova da area de planos deve usar `t("...")` e estar no dicionario de `src/i18n.ts`.
- Os beneficios dos cards usam linguagem de produto (`Ativações Premium`). A tabela comparativa mostra as regras de limite e cooldown.
- Tooltips explicam regra sem transformar o card em texto tecnico: Bronze tem limite mensal, Prata mantem cooldown, Ouro limita somente a repeticao do mesmo jogo.

## Billing E Retorno

- O navegador envia apenas `planTier`, periodo e forma de pagamento; valores e Price IDs sao escolhidos e validados pela API.
- Cartao mensal/semestral/anual usa Stripe; Pix e manual quando configurado. Semestral cobra o total a cada seis meses no cartão e compra seis meses no Pix, sem parcelamento mensal implícito.
- O SDK de segurança do Mercado Pago usado no Pix precisa permanecer permitido na CSP (`https://www.mercadopago.com` em `script-src` e `https://api.mercadopago.com` em `connect-src`). As fontes Google usadas pelo design system também exigem `fonts.googleapis.com`/`fonts.gstatic.com` na CSP.
- Stripe retorna para `/download?checkout=success&session_id=...`. O retorno deve abrir o fluxo de `Meu acesso` enquanto o checkout é reconciliado e, quando a licença estiver disponível, fechar o modal e focar o painel `#resultado-acesso` que exibe a licença. Esse foco precisa acontecer depois da expansão visual do painel; não depender de um único scroll imediato.
- Reutilizacao de checkout deve considerar periodo, tier e eventual licenca de reativacao.
- Upgrade/downgrade de cartão já é oferecido em `Meu acesso`, com preview e decisão de timing na API. Downgrade de tier ou redução de duração fica para o fim do período pago; demais mudanças elegíveis exigem confirmação na Stripe antes da liberação.
- Pix ativo pode subir de tier no mesmo período ou passar a um período mais longo a qualquer momento pelo preview de troca da API. O crédito proporcional do Pix ainda não usado reduz o valor devido: no mesmo período, o upgrade preserva o vencimento; ao alongar o período, o novo ciclo começa na confirmação do pagamento.
- Redução de tier sem alongar o período, ou redução do próprio período no Pix, só pode ser solicitada nos últimos sete dias. O pagamento antecipado cobre o próximo período, enquanto o plano atual permanece até o vencimento. Após vencimento, a pessoa escolhe tier e período para reativar a mesma chave.
- Pix ativo também pode migrar para cartão por Checkout Stripe hospedado. A troca apenas de método preserva o vencimento Pix e coleta o cartão sem nova cobrança nesse período; um upgrade usa o crédito Pix não consumido. A API bloqueia a abertura dessa primeira migração nas últimas 24h30 antes do vencimento.

## Ativacao Premium

Para ativações Premium, a ativacao e contabilizada quando `completePremiumActivation` conclui no backend. Bronze consome uma das tres ativacoes e o cooldown e aplicado nesse mesmo momento. Esta tela nao deve mover confirmacao para depois do Launcher nem introduzir rollback automatico.

## Recuperação da senha de Meu acesso

- O link “Esqueci minha senha” fica na identificação do Meu acesso e usa os mesmos campos e botões do site.
- O pedido informa somente o e-mail e o idioma. Quando não existe um acesso recuperável, a interface mostra: “Não foi possível recuperar seu acesso com o e-mail informado. Confira os dados ou entre em contato com o suporte.” Essa diferenciação revela o resultado da busca por e-mail; não retornar status da licença, nomes ou motivos internos.
- O e-mail utiliza o transporte transacional existente. O link abre `/meu-acesso` com token no fragmento e validade de 30 minutos; o fragmento é removido da barra de endereço na abertura e o token não é persistido no armazenamento do navegador.
- A nova senha e sua confirmação seguem as regras atuais da senha de recuperação. A conclusão retorna automaticamente ao login com a confirmação de que a pessoa já pode entrar novamente.
- O link só pode ser usado uma vez. A confirmação encerra as sessões públicas anteriores, os handoffs ainda não utilizados e os outros links de redefinição da licença. Não cria uma sessão automaticamente.
- Licenças antigas com contato por e-mail e sem senha também podem solicitar o link para criar a primeira senha. Nada é alterado antes da confirmação. Se o contato mudar, a licença for revogada ou uma senha for cadastrada enquanto o link estiver aberto, ele perde a validade; as mesmas condições são conferidas novamente na gravação atômica.
- API: `POST /api/public/access/password-reset/request` e `POST /api/public/access/password-reset/confirm`. Aplicar a migration `0104_public_password_resets.sql` antes de publicar a API e publicar o Public por último. Nenhuma migration remota ou publicação é feita pelos testes locais.
