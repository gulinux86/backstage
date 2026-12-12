import { createTranslationMessages } from '@backstage/frontend-plugin-api';
import { coreComponentsTranslationRef } from '@backstage/core-components/alpha';

export default createTranslationMessages({
  ref: coreComponentsTranslationRef,
  messages: {
    'signIn.title': 'Entrar',
    'signIn.loginFailed': 'Falha no login',
    'signIn.customProvider.title': 'Usuário personalizado',
    'signIn.customProvider.subtitle':
      'Informe seu próprio ID de usuário e credenciais.\n Esta escolha não será salva.',
    'signIn.customProvider.userId': 'ID de usuário',
    'signIn.customProvider.tokenInvalid':
      'O token não é um JWT OpenID Connect válido',
    'signIn.customProvider.continue': 'Continuar',
    'signIn.customProvider.idToken': 'ID Token (opcional)',
    'signIn.guestProvider.title': 'Convidado',
    'signIn.guestProvider.subtitle':
      'Entrar como convidado.\n Você não terá uma identidade verificada, e alguns recursos podem ficar indisponíveis.',
    'signIn.guestProvider.enter': 'Entrar',
    skipToContent: 'Pular para o conteúdo',
    'copyTextButton.tooltipText': 'Texto copiado para a área de transferência',
    'simpleStepper.reset': 'Recomeçar',
    'simpleStepper.finish': 'Concluir',
    'simpleStepper.next': 'Próximo',
    'simpleStepper.skip': 'Pular',
    'simpleStepper.back': 'Voltar',
    'errorPage.subtitle': 'ERRO {{status}}: {{statusMessage}}',
    'errorPage.title': 'Parece que algo deu errado!',
    'errorPage.goBack': 'Voltar',
    'errorPage.showMoreDetails': 'Mostrar mais detalhes',
    'errorPage.showLessDetails': 'Mostrar menos detalhes',
    'emptyState.missingAnnotation.title': 'Anotação ausente',
    'emptyState.missingAnnotation.actionTitle':
      'Adicione a anotação ao YAML do seu componente, como no exemplo destacado abaixo:',
    'emptyState.missingAnnotation.readMore': 'Saiba mais',
    'supportConfig.default.title': 'Suporte não configurado',
    'supportConfig.default.linkTitle':
      'Adicione a chave de configuração `app.support`',
    'errorBoundary.title': 'Procure {{slackChannel}} para obter ajuda.',
    'oauthRequestDialog.title': 'Login necessário',
    'oauthRequestDialog.authRedirectTitle':
      'Isto vai redirecionar você para o login OAuth.',
    'oauthRequestDialog.login': 'Entrar',
    'oauthRequestDialog.rejectAll': 'Recusar todos',
    'oauthRequestDialog.message':
      'Entre para permitir que o {{appTitle}} acesse as APIs e identidades do {{provider}}.',
    'supportButton.title': 'Suporte',
    'supportButton.close': 'Fechar',
    'table.filter.title': 'Filtros',
    'table.filter.clearAll': 'Limpar tudo',
    'table.filter.placeholder': 'Todos os resultados',
    'table.body.emptyDataSourceMessage': 'Nenhum registro para exibir',
    'table.pagination.firstTooltip': 'Primeira página',
    'table.pagination.labelDisplayedRows': '{from}-{to} de {count}',
    'table.pagination.labelRowsSelect': 'linhas',
    'table.pagination.lastTooltip': 'Última página',
    'table.pagination.nextTooltip': 'Próxima página',
    'table.pagination.previousTooltip': 'Página anterior',
    'table.toolbar.search': 'Filtrar',
    'table.header.actions': 'Ações',
    'alertDisplay.message_one': '({{ count }} mensagem mais recente)',
    'alertDisplay.message_other': '({{ count }} mensagens mais recentes)',
    'autoLogout.stillTherePrompt.title': 'Saindo por inatividade',
    'autoLogout.stillTherePrompt.buttonText': 'Estou aqui! Não sair',
    'dependencyGraph.fullscreenTooltip': 'Alternar tela cheia',
    'proxiedSignInPage.title':
      'Parece que você não está conectado. Tente recarregar a página.',
    'logViewer.downloadBtn.tooltip': 'Baixar logs',
    'logViewer.copyBtn.tooltip': 'Copiar logs para a área de transferência',
    'logViewer.searchField.placeholder': 'Buscar',
  },
});
