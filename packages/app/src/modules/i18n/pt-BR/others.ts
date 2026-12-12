import { createTranslationMessages } from '@backstage/frontend-plugin-api';
import { userSettingsTranslationRef } from '@backstage/plugin-user-settings/alpha';
import { techdocsTranslationRef } from '@backstage/plugin-techdocs/alpha';
import { orgTranslationRef } from '@backstage/plugin-org/alpha';
import { catalogGraphTranslationRef } from '@backstage/plugin-catalog-graph/alpha';
import { apiDocsTranslationRef } from '@backstage/plugin-api-docs/alpha';

/* Settings, TechDocs, org pages, the catalog graph and API docs (see ../index.ts). */

export const userSettings = createTranslationMessages({
  ref: userSettingsTranslationRef,
  messages: {
    'languageToggle.title': 'Idioma',
    'languageToggle.description': 'Mudar o idioma',
    'languageToggle.select': 'Selecionar idioma {{language}}',
    'themeToggle.title': 'Tema',
    'themeToggle.description': 'Mudar o tema',
    'themeToggle.select': 'Selecionar {{theme}}',
    'themeToggle.selectAuto': 'Selecionar tema automático',
    'themeToggle.names.light': 'Índigo — claro',
    'themeToggle.names.dark': 'Índigo — escuro',
    'themeToggle.names.auto': 'Automático',
    'signOutMenu.title': 'Sair',
    'signOutMenu.moreIconTitle': 'mais',
    'pinToggle.title': 'Fixar menu lateral',
    'pinToggle.description': 'Impede que o menu lateral seja recolhido',
    'pinToggle.switchTitles.unpin': 'Desafixar menu lateral',
    'pinToggle.switchTitles.pin': 'Fixar menu lateral',
    'pinToggle.ariaLabelTitle': 'Chave para fixar o menu lateral',
    'identityCard.title': 'Identidade no Backstage',
    'identityCard.noIdentityTitle': 'Sem identidade no Backstage',
    'identityCard.userEntity': 'Entidade do usuário',
    'identityCard.ownershipEntities': 'Entidades de propriedade',
    'defaultProviderSettings.description':
      'Autentica nas APIs e identidades do {{provider}}',
    'emptyProviders.title': 'Nenhum provedor de autenticação',
    'emptyProviders.description':
      'Você pode adicionar provedores de autenticação ao Backstage para se autenticar com eles.',
    'emptyProviders.action.title':
      'Abra o app-config.yaml e faça as mudanças destacadas abaixo:',
    'emptyProviders.action.readMoreButtonTitle': 'Saiba mais',
    'providerSettingsItem.title.signIn': 'Entrar no {{title}}',
    'providerSettingsItem.title.signOut': 'Sair do {{title}}',
    'providerSettingsItem.buttonTitle.signIn': 'Entrar',
    'providerSettingsItem.buttonTitle.signOut': 'Sair',
    'authProviders.title': 'Provedores disponíveis',
    'defaultSettingsPage.tabsTitle.general': 'Geral',
    'defaultSettingsPage.tabsTitle.authProviders': 'Provedores de autenticação',
    'defaultSettingsPage.tabsTitle.featureFlags': 'Feature flags',
    'featureFlags.title': 'Feature flags',
    'featureFlags.description':
      'Recarregue a página depois de ligar ou desligar uma feature flag',
    'featureFlags.emptyFlags.title': 'Nenhuma feature flag',
    'featureFlags.emptyFlags.description':
      'Feature flags permitem que plugins registrem recursos opcionais para os usuários ativarem, por exemplo para testes A/B manuais.',
    'featureFlags.emptyFlags.action.title':
      'Um exemplo de como adicionar uma feature flag está destacado abaixo:',
    'featureFlags.emptyFlags.action.readMoreButtonTitle': 'Saiba mais',
    'featureFlags.filterTitle': 'Filtrar',
    'featureFlags.clearFilter': 'Limpar filtro',
    'featureFlags.flagItem.title.disable': 'Desativar',
    'featureFlags.flagItem.title.enable': 'Ativar',
    'featureFlags.flagItem.subtitle.registeredInApplication':
      'Registrada na aplicação',
    'featureFlags.flagItem.subtitle.registeredInPlugin':
      'Registrada no plugin {{pluginId}}',
    'settingsLayout.title': 'Configurações',
    sidebarTitle: 'Configurações',
    'profileCard.title': 'Perfil',
    'appearanceCard.title': 'Aparência',
  },
});

export const techdocs = createTranslationMessages({
  ref: techdocsTranslationRef,
  messages: {
    'aboutCard.viewTechdocs': 'Ver documentação',
    'buildLogs.title': 'Detalhes do build',
    'buildLogs.closeDrawer': 'Fechar o painel',
    'buildLogs.showBuildLogs': 'Mostrar logs do build',
    'buildLogs.waitingForLogs': 'Aguardando logs...',
    'stateIndicator.initialBuild.message':
      'Esta documentação está sendo acessada pela primeira vez e está sendo preparada. Os próximos acessos são bem mais rápidos.',
    'stateIndicator.contentStaleRefreshing.message':
      'Uma versão mais nova desta documentação está sendo preparada e estará disponível em breve.',
    'stateIndicator.contentStaleReady.message':
      'Uma versão mais nova desta documentação está disponível. Recarregue para ver.',
    'stateIndicator.contentStaleReady.refreshButton': 'Recarregar',
    'stateIndicator.contentStaleError.message':
      'Falhou o build de uma versão mais nova desta documentação.',
    'redirectNotification.redirectNow': 'Redirecionar agora',
    'search.noResults': 'Nenhum resultado encontrado',
    'search.placeholder': 'Buscar na documentação de {{entityTitle}}',
    'readerPageHeader.owner': 'Dono',
    'readerPageHeader.lifecycle': 'Ciclo de vida',
    'readerPageHeader.source': 'Código',
    'home.supportButton': 'Encontre a documentação do seu ecossistema.',
    'pageWrapper.title': 'Documentação',
    'pageWrapper.subtitle': 'Documentação disponível em {{orgName}}',
    'table.columns.document': 'Documento',
    'table.columns.owner': 'Dono',
    'table.columns.kind': 'Tipo de entidade',
    'table.columns.type': 'Tipo',
    'table.header.actions': 'Ações',
    'table.toolbar.searchPlaceholder': 'Filtrar',
    'table.pagination.labelRowsSelect': 'linhas',
    'table.body.emptyDataSourceMessage': 'Nenhum registro para exibir',
    'table.actions.copyDocsUrl': 'Clique para copiar o link da documentação',
    'table.actions.addToFavorites': 'Adicionar aos favoritos',
    'table.actions.removeFromFavorites': 'Remover dos favoritos',
    'table.emptyState.title': 'Nenhum documento para mostrar',
    'table.emptyState.description':
      'Crie seu próprio documento. Veja os primeiros passos.',
    'table.emptyState.docsButton': 'DOCUMENTAÇÃO',
    'table.title.all': 'Todos',
    'error.couldNotLoad':
      'Não foi possível carregar a documentação disponível.',
    'nav.title': 'Documentação',
    'entityContent.title': 'Documentação',
    'reader.settings': 'Configurações',
  },
});

export const org = createTranslationMessages({
  ref: orgTranslationRef,
  messages: {
    'groupProfileCard.groupNotFound': 'Grupo não encontrado',
    'groupProfileCard.editIconButtonTitle': 'Editar metadados',
    'groupProfileCard.refreshIconButtonTitle':
      'Agendar atualização da entidade',
    'groupProfileCard.refreshIconButtonAriaLabel': 'Atualizar',
    'groupProfileCard.listItemTitle.entityRef': 'Referência da entidade',
    'groupProfileCard.listItemTitle.email': 'E-mail',
    'groupProfileCard.listItemTitle.parentGroup': 'Grupo pai',
    'groupProfileCard.listItemTitle.childGroups': 'Grupos filhos',
    'membersListCard.cardLabel': 'Página do usuário {{memberName}}',
    'membersListCard.title': 'Membros de {{groupName}}',
    'membersListCard.noMembersDescription': 'Este grupo não tem membros.',
    'membersListCard.noSearchResult':
      'Nenhum membro encontrado para "{{searchTerm}}".',
    'membersListCard.aggregateMembersToggle.label': 'Incluir subgrupos',
    'ownershipCard.title': 'Propriedade',
    'ownershipCard.aggregateRelationsToggle.label':
      'Incluir propriedade indireta',
    'userProfileCard.userNotFound': 'Usuário não encontrado',
    'userProfileCard.editIconButtonTitle': 'Editar metadados',
    'userProfileCard.listItemTitle.email': 'E-mail',
    'userProfileCard.listItemTitle.memberOf': 'Membro de',
    'userProfileCard.moreGroupButtonTitle': '...Mais ({{number}})',
    'userProfileCard.allGroupDialog.title': 'Todos os grupos de {{name}}:',
    'userProfileCard.allGroupDialog.closeButtonTitle': 'Fechar',
  },
});

export const catalogGraph = createTranslationMessages({
  ref: catalogGraphTranslationRef,
  messages: {
    'catalogGraphCard.title': 'Relações',
    'catalogGraphCard.deepLinkTitle': 'Ver grafo',
    'catalogGraphPage.title': 'Grafo do catálogo',
    'catalogGraphPage.filterToggleButtonTitle': 'Filtros',
    'catalogGraphPage.supportButtonDescription':
      'Comece a acompanhar seu componente adicionando-o ao catálogo de software.',
    'catalogGraphPage.simplifiedSwitchLabel': 'Simplificado',
    'catalogGraphPage.mergeRelationsSwitchLabel': 'Mesclar relações',
    'catalogGraphPage.zoomOutDescription':
      'Use pinça e zoom para navegar pelo diagrama. Clique para mudar o nó ativo; shift + clique para abrir a entidade.',
    'catalogGraphPage.curveFilter.title': 'Curva',
    'catalogGraphPage.curveFilter.curveMonotoneX': 'Monotônica X',
    'catalogGraphPage.curveFilter.curveStepBefore': 'Degrau antes',
    'catalogGraphPage.directionFilter.title': 'Direção',
    'catalogGraphPage.directionFilter.leftToRight':
      'Da esquerda para a direita',
    'catalogGraphPage.directionFilter.rightToLeft':
      'Da direita para a esquerda',
    'catalogGraphPage.directionFilter.topToBottom': 'De cima para baixo',
    'catalogGraphPage.directionFilter.bottomToTop': 'De baixo para cima',
    'catalogGraphPage.maxDepthFilter.title': 'Profundidade máxima',
    'catalogGraphPage.maxDepthFilter.inputPlaceholder': '∞ Infinita',
    'catalogGraphPage.maxDepthFilter.clearButtonAriaLabel':
      'limpar profundidade máxima',
    'catalogGraphPage.selectedKindsFilter.title': 'Tipos',
    'catalogGraphPage.selectedRelationsFilter.title': 'Relações',
  },
});

export const apiDocs = createTranslationMessages({
  ref: apiDocsTranslationRef,
  messages: {
    'apiDefinitionCard.error.title': 'Não foi possível carregar a API',
    'apiDefinitionCard.rawButtonTitle': 'Bruto',
    'apiDefinitionDialog.closeButtonTitle': 'Fechar',
    'apiDefinitionDialog.tabsAriaLabel': 'Opções da definição da API',
    'apiDefinitionDialog.toggleButtonAriaLabel':
      'Abrir ou fechar a definição da API',
    'apiDefinitionDialog.rawButtonTitle': 'Bruto',
    'defaultApiExplorerPage.title': 'APIs',
    'defaultApiExplorerPage.subtitle': 'Explorador de APIs de {{orgName}}',
    'defaultApiExplorerPage.pageTitleOverride': 'APIs',
    'defaultApiExplorerPage.createButtonTitle': 'Registrar API existente',
    'defaultApiExplorerPage.supportButtonTitle': 'Todas as suas APIs',
    'consumedApisCard.title': 'APIs consumidas',
    'consumedApisCard.error.title': 'Não foi possível carregar as APIs',
    'consumedApisCard.emptyContent.title': 'Este {{entity}} não consome APIs.',
    'hasApisCard.title': 'APIs',
    'hasApisCard.error.title': 'Não foi possível carregar as APIs',
    'hasApisCard.emptyContent.title': 'Este {{entity}} não contém APIs.',
    'providedApisCard.title': 'APIs fornecidas',
    'providedApisCard.error.title': 'Não foi possível carregar as APIs',
    'providedApisCard.emptyContent.title': 'Este {{entity}} não fornece APIs.',
    'apiEntityColumns.typeTitle': 'Tipo',
    'apiEntityColumns.apiDefinitionTitle': 'Definição da API',
    'consumingComponentsCard.title': 'Consumidores',
    'consumingComponentsCard.error.title':
      'Não foi possível carregar os componentes',
    'consumingComponentsCard.emptyContent.title':
      'Nenhum componente consome esta API.',
    'providingComponentsCard.title': 'Fornecedores',
    'providingComponentsCard.error.title':
      'Não foi possível carregar os componentes',
    'providingComponentsCard.emptyContent.title':
      'Nenhum componente fornece esta API.',
    apisCardHelpLinkTitle: 'Saiba como mudar isto.',
  },
});
