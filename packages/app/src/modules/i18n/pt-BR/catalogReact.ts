import { createTranslationMessages } from '@backstage/frontend-plugin-api';
import { catalogReactTranslationRef } from '@backstage/plugin-catalog-react/alpha';

export default createTranslationMessages({
  ref: catalogReactTranslationRef,
  messages: {
    'catalogFilter.title': 'Filtros',
    'catalogFilter.buttonTitle': 'Filtros',
    'entityKindPicker.title': 'Tipo de entidade',
    'entityKindPicker.errorMessage': 'Falha ao carregar os tipos de entidade',
    'entityLifecyclePicker.title': 'Ciclo de vida',
    'entityNamespacePicker.title': 'Namespace',
    'entityOwnerPicker.title': 'Dono',
    'entityProcessingStatusPicker.title': 'Status de processamento',
    'entityTagPicker.title': 'Tags',
    'entityPeekAheadPopover.title': 'Abra a entidade para ver todas as tags.',
    'entityPeekAheadPopover.emailCardAction.title':
      'Enviar e-mail para {{email}}',
    'entityPeekAheadPopover.emailCardAction.subTitle': 'mailto {{email}}',
    'entityPeekAheadPopover.emailCardAction.ariaLabel': 'E-mail',
    'entityPeekAheadPopover.entityCardActionsAriaLabel': 'Mostrar',
    'entityPeekAheadPopover.entityCardActionsTitle': 'Mostrar detalhes',
    'entitySearchBar.placeholder': 'Buscar',
    'entityTypePicker.title': 'Tipo',
    'entityTypePicker.errorMessage': 'Falha ao carregar os tipos',
    'entityTypePicker.optionAllTitle': 'todos',
    'favoriteEntity.addToFavorites': 'Adicionar aos favoritos',
    'favoriteEntity.removeFromFavorites': 'Remover dos favoritos',
    'inspectEntityDialog.title': 'Inspetor de entidade',
    'inspectEntityDialog.closeButtonTitle': 'Fechar',
    'inspectEntityDialog.ancestryPage.title': 'Ancestrais',
    'inspectEntityDialog.ancestryPage.description':
      'Estes são os ancestrais da entidade atual, ou seja, a cadeia de entidades até ela, em que {{processorsLink}} entidades filhas que levaram à existência da atual. Este mecanismo é totalmente diferente das relações.',
    'inspectEntityDialog.ancestryPage.processorsLink': 'processadores emitiram',
    'inspectEntityDialog.colocatedPage.title': 'Na mesma origem',
    'inspectEntityDialog.colocatedPage.description':
      'Estas são as entidades que vêm da mesma fonte que esta (por exemplo, do mesmo arquivo YAML) ou da mesma origem (por exemplo, a URL registrada originalmente).',
    'inspectEntityDialog.colocatedPage.alertNoLocation':
      'A entidade não tem informação de location.',
    'inspectEntityDialog.colocatedPage.alertNoEntity':
      'Não há outras entidades nesta location.',
    'inspectEntityDialog.colocatedPage.locationHeader': 'Na mesma location',
    'inspectEntityDialog.colocatedPage.originHeader': 'Na mesma origem',
    'inspectEntityDialog.colocatedPage.entityListAriaLabel':
      'Entidades na mesma origem',
    'inspectEntityDialog.jsonPage.title': 'Entidade em JSON',
    'inspectEntityDialog.jsonPage.description':
      'Os dados brutos da entidade, como vêm do catálogo, em JSON.',
    'inspectEntityDialog.overviewPage.title': 'Visão geral',
    'inspectEntityDialog.overviewPage.relation.title': 'Relações',
    'inspectEntityDialog.overviewPage.status.title': 'Status',
    'inspectEntityDialog.overviewPage.identity.title': 'Identidade',
    'inspectEntityDialog.overviewPage.metadata.title': 'Metadados',
    'inspectEntityDialog.overviewPage.annotations': 'Anotações',
    'inspectEntityDialog.overviewPage.labels': 'Labels',
    'inspectEntityDialog.overviewPage.tags': 'Tags',
    'inspectEntityDialog.overviewPage.copyAriaLabel': 'Copiar {{label}}',
    'inspectEntityDialog.overviewPage.copiedStatus': 'Copiado',
    'inspectEntityDialog.overviewPage.helpLinkAriaLabel': 'Saiba mais',
    'inspectEntityDialog.yamlPage.title': 'Entidade em YAML',
    'inspectEntityDialog.yamlPage.description':
      'Os dados brutos da entidade, como vêm do catálogo, em YAML.',
    'inspectEntityDialog.tabNames.overview': 'Visão geral',
    'inspectEntityDialog.tabNames.ancestry': 'Ancestrais',
    'inspectEntityDialog.tabNames.colocated': 'Mesma origem',
    'inspectEntityDialog.tabNames.json': 'JSON bruto',
    'inspectEntityDialog.tabNames.yaml': 'YAML bruto',
    'inspectEntityDialog.tabsAriaLabel': 'Opções do inspetor',
    'unregisterEntityDialog.title':
      'Tem certeza de que quer remover o registro desta entidade?',
    'unregisterEntityDialog.cancelButtonTitle': 'Cancelar',
    'unregisterEntityDialog.deleteButtonTitle': 'Excluir entidade',
    'unregisterEntityDialog.deleteEntitySuccessMessage':
      'Entidade {{entityName}} removida',
    'unregisterEntityDialog.bootstrapState.title':
      'Não é possível remover o registro desta entidade, porque ela vem de uma configuração protegida do Backstage (location "{{location}}"). Se achar que é um erro, fale com quem integra o {{appTitle}}.',
    'unregisterEntityDialog.bootstrapState.advancedDescription':
      'Você pode excluir a própria entidade do catálogo. Faça isso só se souber que o arquivo do catálogo foi apagado ou movido da origem; caso contrário, a entidade reaparece na próxima atualização do catálogo.',
    'unregisterEntityDialog.bootstrapState.advancedOptions': 'Opções avançadas',
    'unregisterEntityDialog.onlyDeleteStateTitle':
      'Esta entidade não parece vir de uma location registrada. A única opção é excluí-la diretamente do catálogo.',
    'unregisterEntityDialog.unregisterState.title':
      'Esta ação vai remover o registro das seguintes entidades:',
    'unregisterEntityDialog.unregisterState.subTitle':
      'Localizadas na seguinte location:',
    'unregisterEntityDialog.unregisterState.description':
      'Para desfazer, basta registrar a entidade de novo no {{appTitle}}.',
    'unregisterEntityDialog.unregisterState.unregisterButtonTitle':
      'Remover registro da location',
    'unregisterEntityDialog.unregisterState.advancedOptions':
      'Opções avançadas',
    'unregisterEntityDialog.unregisterState.advancedDescription':
      'Você também pode excluir a própria entidade do catálogo. Faça isso só se souber que o arquivo do catálogo foi apagado ou movido da origem; caso contrário, a entidade reaparece na próxima atualização do catálogo.',
    'unregisterEntityDialog.errorStateTitle':
      'Erro interno: estado desconhecido',
    'userListPicker.defaultOrgName': 'Empresa',
    'userListPicker.personalFilter.title': 'Pessoal',
    'userListPicker.personalFilter.ownedLabel': 'Meus',
    'userListPicker.personalFilter.starredLabel': 'Favoritos',
    'userListPicker.orgFilterAllLabel': 'Todos',
    'entityTableColumnTitle.name': 'Nome',
    'entityTableColumnTitle.system': 'Sistema',
    'entityTableColumnTitle.owner': 'Dono',
    'entityTableColumnTitle.type': 'Tipo',
    'entityTableColumnTitle.lifecycle': 'Ciclo de vida',
    'entityTableColumnTitle.namespace': 'Namespace',
    'entityTableColumnTitle.description': 'Descrição',
    'entityTableColumnTitle.tags': 'Tags',
    'entityTableColumnTitle.targets': 'Alvos',
    'entityTableColumnTitle.title': 'Título',
    'entityTableColumnTitle.label': 'Label',
    'entityTableColumnTitle.domain': 'Domínio',
    'entityRelationCard.emptyHelpLinkTitle': 'Saiba como mudar isto.',
    'missingAnnotationEmptyState.title': 'Anotação ausente',
    'missingAnnotationEmptyState.readMore': 'Saiba mais',
    'missingAnnotationEmptyState.annotationYaml':
      'Adicione a anotação ao YAML do seu {{entityKind}}, como no exemplo destacado abaixo:',
    'missingAnnotationEmptyState.generateDescription_one':
      'Falta a anotação {{annotations}}. Adicione a anotação ao seu {{entityKind}} para habilitar esta ferramenta.',
    'missingAnnotationEmptyState.generateDescription_other':
      'Faltam as anotações {{annotations}}. Adicione as anotações ao seu {{entityKind}} para habilitar esta ferramenta.',
  },
});
