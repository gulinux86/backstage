import { createTranslationMessages } from '@backstage/frontend-plugin-api';
import { scaffolderReactTranslationRef } from '@backstage/plugin-scaffolder-react/alpha';
import { homeTranslationRef } from '@backstage/plugin-home/alpha';
import { homeReactTranslationRef } from '@backstage/plugin-home-react/alpha';
import { searchTranslationRef } from '@backstage/plugin-search/alpha';
import { searchReactTranslationRef } from '@backstage/plugin-search-react/alpha';

/* The plugins with few strings, one export each (see ../index.ts). */

export const scaffolderReact = createTranslationMessages({
  ref: scaffolderReactTranslationRef,
  messages: {
    'scaffolderPageContextMenu.moreLabel': 'mais',
    'scaffolderPageContextMenu.createLabel': 'Criar',
    'scaffolderPageContextMenu.editorLabel': 'Gerenciar templates',
    'scaffolderPageContextMenu.actionsLabel': 'Ações instaladas',
    'scaffolderPageContextMenu.tasksLabel': 'Execuções',
    'scaffolderPageContextMenu.templatingExtensionsLabel':
      'Extensões de templating',
    'stepper.backButtonText': 'Voltar',
    'stepper.createButtonText': 'Criar',
    'stepper.reviewButtonText': 'Revisar',
    'stepper.stepIndexLabel': 'Passo {{index, number}}',
    'stepper.nextButtonText': 'Próximo',
    'templateCategoryPicker.title': 'Categorias',
    'templateCard.noDescription': 'Sem descrição',
    'templateCard.chooseButtonText': 'Escolher',
    'cardHeader.detailBtnTitle': 'Mostrar detalhes do template',
    'templateOutputs.title': 'Saída em texto',
    'workflow.noDescription': 'Sem descrição',
  },
});

export const home = createTranslationMessages({
  ref: homeTranslationRef,
  messages: {
    'addWidgetDialog.title': 'Adicionar widget ao painel',
    'addWidgetDialog.noAvailableWidgets':
      'Todos os widgets disponíveis já estão no painel.',
    'customHomepageButtons.edit': 'Editar',
    'customHomepageButtons.restoreDefaults': 'Restaurar padrão',
    'customHomepageButtons.clearAll': 'Limpar tudo',
    'customHomepageButtons.addWidget': 'Adicionar widget',
    'customHomepageButtons.save': 'Salvar',
    'customHomepageButtons.cancel': 'Cancelar',
    'customHomepage.noWidgets':
      "Nenhum widget adicionado. Comece clicando em 'Adicionar widget'.",
    'widgetSettingsOverlay.editSettingsTooltip': 'Editar configurações',
    'widgetSettingsOverlay.editSettingsTooptip': 'Editar configurações',
    'widgetSettingsOverlay.deleteWidgetTooltip': 'Remover widget',
    'widgetSettingsOverlay.submitButtonTitle': 'Enviar',
    'widgetSettingsOverlay.cancelButtonTitle': 'Cancelar',
    'starredEntityListItem.removeFavoriteEntityTitle': 'Remover dos favoritos',
    'visitList.empty.title': 'Ainda não há visitas para mostrar.',
    'visitList.empty.description':
      'Conforme você usa o portal, suas visitas aparecem aqui como atalho para continuar de onde parou.',
    'visitList.few.title':
      'Quanto mais páginas você visitar, mais aparecem aqui.',
    'visitList.disabled.title': 'O registro de visitas não está habilitado.',
    'visitList.disabled.description':
      'Habilite o registro de visitas no app-config.yaml para ver aqui as páginas mais visitadas e as recentes.',
    'quickStart.title': 'Primeiros passos',
    'quickStart.description': 'Comece a usar o Backstage',
    'quickStart.learnMoreLinkTitle': 'Saiba mais',
    'starredEntities.noStarredEntitiesMessage':
      'Clique na estrela ao lado do nome de uma entidade para adicioná-la aqui!',
    'visitedByType.action.viewMore': 'Ver mais',
    'visitedByType.action.viewLess': 'Ver menos',
    'featuredDocsCard.learnMoreTitle': 'SAIBA MAIS',
    'featuredDocsCard.empty.title': 'Nenhum documento para mostrar',
    'featuredDocsCard.empty.description':
      'Crie seu próprio documento. Veja os primeiros passos.',
    'featuredDocsCard.empty.learnMoreLinkTitle': 'DOCUMENTAÇÃO',
  },
});

export const homeReact = createTranslationMessages({
  ref: homeReactTranslationRef,
  messages: {
    'settingsModal.title': 'Configurações',
    'settingsModal.closeButtonTitle': 'Fechar',
    'cardExtension.settingsButtonTitle': 'Configurações',
  },
});

export const search = createTranslationMessages({
  ref: searchTranslationRef,
  messages: {
    'searchModal.viewFullResults': 'Ver todos os resultados',
    'searchType.allResults': 'Todos os resultados',
    'searchType.tabs.allTitle': 'Todos',
    'searchType.accordion.allTitle': 'Todos',
    'searchType.accordion.collapse': 'Recolher',
    'searchType.accordion.numberOfResults': '{{number}} resultados',
    'sidebarSearchModal.title': 'Buscar',
  },
});

export const searchReact = createTranslationMessages({
  ref: searchReactTranslationRef,
  messages: {
    'searchBar.title': 'Buscar',
    'searchBar.placeholder': 'Buscar em {{org}}',
    'searchBar.clearButtonTitle': 'Limpar',
    'searchFilter.allOptionTitle': 'Todos',
    'searchPagination.limitLabel': 'Resultados por página:',
    'searchPagination.limitText': 'de {{num}}',
    noResultsDescription: 'Nenhum resultado encontrado',
    'searchResultGroup.linkTitle': 'Ver todos',
    'searchResultGroup.addFilterButtonTitle': 'Adicionar filtro',
    'searchResultPager.previous': 'Anterior',
    'searchResultPager.next': 'Próximo',
  },
});
