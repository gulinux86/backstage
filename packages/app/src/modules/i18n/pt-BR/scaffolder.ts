import { createTranslationMessages } from '@backstage/frontend-plugin-api';
import { scaffolderTranslationRef } from '@backstage/plugin-scaffolder/alpha';

export default createTranslationMessages({
  ref: scaffolderTranslationRef,
  messages: {
    'aboutCard.launchTemplate': 'Abrir template',
    'actionsPage.title': 'Ações instaladas',
    'actionsPage.pageTitle': 'Criar um novo componente',
    'actionsPage.subtitle': 'Todas as ações instaladas',
    'actionsPage.content.emptyState.title': 'Nenhuma informação para exibir',
    'actionsPage.content.emptyState.description':
      'Não há ações instaladas ou houve um problema de comunicação com o backend.',
    'actionsPage.content.searchFieldPlaceholder': 'Buscar uma ação',
    'actionsPage.action.input': 'Entrada',
    'actionsPage.action.output': 'Saída',
    'actionsPage.action.examples': 'Exemplos',
    'fields.entityNamePicker.title': 'Nome',
    'fields.entityNamePicker.description': 'Nome único do componente',
    'fields.entityPicker.title': 'Entidade',
    'fields.entityPicker.description': 'Uma entidade do catálogo',
    'fields.entityTagsPicker.title': 'Tags',
    'fields.entityTagsPicker.description':
      "Adicione as tags relevantes e tecle 'Enter' para cada nova tag. Formato válido: [a-z0-9+#] separados por [-], no máximo 63 caracteres",
    'fields.multiEntityPicker.title': 'Entidade',
    'fields.multiEntityPicker.description': 'Uma entidade do catálogo',
    'fields.myGroupsPicker.title': 'Entidade',
    'fields.myGroupsPicker.description': 'Uma entidade do catálogo',
    'fields.ownedEntityPicker.title': 'Entidade',
    'fields.ownedEntityPicker.description': 'Uma entidade do catálogo',
    'fields.ownerPicker.title': 'Dono',
    'fields.ownerPicker.description': 'O dono do componente',
    'fields.azureRepoPicker.organization.title': 'Organização',
    'fields.azureRepoPicker.organization.description':
      'A organização à qual o repositório vai pertencer',
    'fields.azureRepoPicker.project.title': 'Projeto',
    'fields.azureRepoPicker.project.description':
      'O projeto ao qual o repositório vai pertencer',
    'fields.bitbucketRepoPicker.workspaces.title': 'Workspaces permitidos',
    'fields.bitbucketRepoPicker.workspaces.inputTitle': 'Workspaces',
    'fields.bitbucketRepoPicker.workspaces.description':
      'O workspace ao qual o repositório vai pertencer',
    'fields.bitbucketRepoPicker.project.title': 'Projetos permitidos',
    'fields.bitbucketRepoPicker.project.inputTitle': 'Projetos',
    'fields.bitbucketRepoPicker.project.description':
      'O projeto ao qual o repositório vai pertencer',
    'fields.gerritRepoPicker.owner.title': 'Dono',
    'fields.gerritRepoPicker.owner.description': 'O dono do projeto (opcional)',
    'fields.gerritRepoPicker.parent.title': 'Pai',
    'fields.gerritRepoPicker.parent.description':
      'O projeto pai ao qual o repositório vai pertencer',
    'fields.giteaRepoPicker.owner.title': 'Donos disponíveis',
    'fields.giteaRepoPicker.owner.inputTitle': 'Dono',
    'fields.giteaRepoPicker.owner.description':
      'Namespace do Gitea ao qual o repositório vai pertencer: organização, grupo, subgrupo, usuário ou projeto.',
    'fields.githubRepoPicker.owner.title': 'Donos disponíveis',
    'fields.githubRepoPicker.owner.inputTitle': 'Dono',
    'fields.githubRepoPicker.owner.description':
      'A organização, usuário ou projeto ao qual o repositório vai pertencer',
    'fields.gitlabRepoPicker.owner.title': 'Donos disponíveis',
    'fields.gitlabRepoPicker.owner.inputTitle': 'Dono',
    'fields.gitlabRepoPicker.owner.description':
      'Namespace do GitLab ao qual o repositório vai pertencer: organização, grupo, subgrupo, usuário ou projeto.',
    'fields.repoUrlPicker.host.title': 'Host',
    'fields.repoUrlPicker.host.description':
      'O host onde o repositório será criado',
    'fields.repoUrlPicker.repository.title': 'Repositórios disponíveis',
    'fields.repoUrlPicker.repository.inputTitle': 'Repositório',
    'fields.repoUrlPicker.repository.description': 'O nome do repositório',
    'fields.repoOwnerPicker.title': 'Dono',
    'fields.repoOwnerPicker.description': 'O dono do repositório',
    'listTaskPage.title': 'Execuções de templates',
    'listTaskPage.pageTitle': 'Execuções de templates',
    'listTaskPage.subtitle': 'Todas as execuções iniciadas',
    'listTaskPage.content.emptyState.title': 'Nenhuma informação para exibir',
    'listTaskPage.content.emptyState.description':
      'Não há execuções ou houve um problema de comunicação com o backend.',
    'listTaskPage.content.tableTitle': 'Execuções',
    'listTaskPage.content.tableCell.taskID': 'ID da execução',
    'listTaskPage.content.tableCell.template': 'Template',
    'listTaskPage.content.tableCell.created': 'Criada em',
    'listTaskPage.content.tableCell.owner': 'Dono',
    'listTaskPage.content.tableCell.status': 'Status',
    'ownerListPicker.title': 'Dono da execução',
    'ownerListPicker.options.owned': 'Minhas',
    'ownerListPicker.options.all': 'Todas',
    'ongoingTask.title': 'Execução de',
    'ongoingTask.pageTitle.hasTemplateName': 'Execução de {{templateName}}',
    'ongoingTask.pageTitle.noTemplateName': 'Execução do template',
    'ongoingTask.subtitle': 'Execução {{taskId}}',
    'ongoingTask.cancelButtonTitle': 'Cancelar',
    'ongoingTask.retryButtonTitle': 'Tentar de novo',
    'ongoingTask.startOverButtonTitle': 'Recomeçar',
    'ongoingTask.hideLogsButtonTitle': 'Ocultar logs',
    'ongoingTask.showLogsButtonTitle': 'Mostrar logs',
    'ongoingTask.contextMenu.moreOptions': 'Mais opções',
    'ongoingTask.contextMenu.hideLogs': 'Ocultar logs',
    'ongoingTask.contextMenu.showLogs': 'Mostrar logs',
    'ongoingTask.contextMenu.hideButtonBar': 'Ocultar barra de botões',
    'ongoingTask.contextMenu.retry': 'Tentar de novo',
    'ongoingTask.contextMenu.showButtonBar': 'Mostrar barra de botões',
    'ongoingTask.contextMenu.startOver': 'Recomeçar',
    'ongoingTask.contextMenu.cancel': 'Cancelar',
    'templateEditorForm.stepper.emptyText':
      'O template não tem parâmetros para pré-visualizar.',
    'renderSchema.tableCell.name': 'Nome',
    'renderSchema.tableCell.title': 'Título',
    'renderSchema.tableCell.description': 'Descrição',
    'renderSchema.tableCell.type': 'Tipo',
    'renderSchema.tableCell.value': 'Valor',
    'renderSchema.undefined': 'Nenhum schema definido',
    'templatingExtensions.title': 'Extensões de templating',
    'templatingExtensions.pageTitle': 'Extensões de templating',
    'templatingExtensions.subtitle': 'As extensões de templating disponíveis',
    'templatingExtensions.content.emptyState.title':
      'Nenhuma informação para exibir',
    'templatingExtensions.content.emptyState.description':
      'Não há extensões de templating ou houve um problema de comunicação com o backend.',
    'templatingExtensions.content.searchFieldPlaceholder':
      'Buscar uma extensão',
    'templatingExtensions.content.filters.title': 'Filtros',
    'templatingExtensions.content.filters.notAvailable':
      'Não há filtros de template definidos.',
    'templatingExtensions.content.filters.metadataAbsent':
      'Metadados do filtro indisponíveis',
    'templatingExtensions.content.filters.schema.input': 'Entrada',
    'templatingExtensions.content.filters.schema.arguments': 'Argumentos',
    'templatingExtensions.content.filters.schema.output': 'Saída',
    'templatingExtensions.content.filters.examples': 'Exemplos',
    'templatingExtensions.content.functions.title': 'Funções',
    'templatingExtensions.content.functions.notAvailable':
      'Não há funções globais de template definidas.',
    'templatingExtensions.content.functions.metadataAbsent':
      'Metadados da função indisponíveis',
    'templatingExtensions.content.functions.schema.arguments': 'Argumentos',
    'templatingExtensions.content.functions.schema.output': 'Saída',
    'templatingExtensions.content.functions.examples': 'Exemplos',
    'templatingExtensions.content.values.title': 'Valores',
    'templatingExtensions.content.values.notAvailable':
      'Não há valores globais de template definidos.',
    'templateTypePicker.title': 'Categorias',
    'templateIntroPage.title': 'Gerenciar templates',
    'templateIntroPage.subtitle':
      'Edite, pré-visualize e teste templates, formulários e campos personalizados',
    'templateFormPage.title': 'Editor de templates',
    'templateFormPage.subtitle':
      'Edite, pré-visualize e teste formulários de templates',
    'templateCustomFieldPage.title': 'Explorador de campos personalizados',
    'templateCustomFieldPage.subtitle':
      'Edite, pré-visualize e teste campos personalizados',
    'templateEditorPage.title': 'Editor de templates',
    'templateEditorPage.subtitle':
      'Edite, pré-visualize e teste templates e seus formulários',
    'templateEditorPage.dryRunResults.title': 'Resultados do dry-run',
    'templateEditorPage.dryRunResultsList.title': 'Resultado {{resultId}}',
    'templateEditorPage.dryRunResultsList.downloadButtonTitle':
      'Baixar como .zip',
    'templateEditorPage.dryRunResultsList.deleteButtonTitle':
      'Excluir resultado',
    'templateEditorPage.dryRunResultsView.tab.files': 'Arquivos',
    'templateEditorPage.dryRunResultsView.tab.log': 'Log',
    'templateEditorPage.dryRunResultsView.tab.output': 'Saída',
    'templateEditorPage.taskStatusStepper.skippedStepTitle': 'Pulado',
    'templateEditorPage.customFieldExplorer.selectFieldLabel':
      'Escolha a extensão de campo personalizado',
    'templateEditorPage.customFieldExplorer.fieldForm.title': 'Opções do campo',
    'templateEditorPage.customFieldExplorer.fieldForm.applyButtonTitle':
      'Aplicar',
    'templateEditorPage.customFieldExplorer.fieldPreview.title':
      'Pré-visualização do campo',
    'templateEditorPage.customFieldExplorer.preview.title': 'Spec do template',
    'templateEditorPage.templateEditorBrowser.closeConfirmMessage':
      'Tem certeza? As alterações não salvas serão perdidas',
    'templateEditorPage.templateEditorBrowser.saveIconTooltip':
      'Salvar todos os arquivos',
    'templateEditorPage.templateEditorBrowser.reloadIconTooltip':
      'Recarregar diretório',
    'templateEditorPage.templateEditorBrowser.closeIconTooltip':
      'Fechar diretório',
    'templateEditorPage.templateEditorIntro.title':
      'Comece escolhendo uma das opções abaixo',
    'templateEditorPage.templateEditorIntro.loadLocal.title':
      'Carregar diretório de template',
    'templateEditorPage.templateEditorIntro.loadLocal.description':
      'Carregue um diretório de template local para editar e testar a execução do seu template.',
    'templateEditorPage.templateEditorIntro.loadLocal.unsupportedTooltip':
      'Suportado só em alguns navegadores baseados em Chromium, com a página carregada por HTTPS',
    'templateEditorPage.templateEditorIntro.createLocal.title':
      'Criar novo template',
    'templateEditorPage.templateEditorIntro.createLocal.description':
      'Crie um diretório de template local para editar e testar a execução do seu template.',
    'templateEditorPage.templateEditorIntro.createLocal.unsupportedTooltip':
      'Suportado só em alguns navegadores baseados em Chromium, com a página carregada por HTTPS',
    'templateEditorPage.templateEditorIntro.formEditor.title':
      'Playground de formulários',
    'templateEditorPage.templateEditorIntro.formEditor.description':
      'Pré-visualize e edite o formulário de um template, com um exemplo ou carregando um template do catálogo.',
    'templateEditorPage.templateEditorIntro.fieldExplorer.title':
      'Explorador de campos personalizados',
    'templateEditorPage.templateEditorIntro.fieldExplorer.description':
      'Veja e teste as extensões de campo personalizado instaladas.',
    'templateEditorPage.templateEditorTextArea.saveIconTooltip':
      'Salvar arquivo',
    'templateEditorPage.templateEditorTextArea.refreshIconTooltip':
      'Recarregar arquivo',
    'templateEditorPage.templateEditorTextArea.emptyStateParagraph':
      'Escolha uma ação no menu de arquivo.',
    'templateEditorPage.templateFormPreviewer.title':
      'Carregar template existente',
    'templateListPage.title': 'Criar um novo componente',
    'templateListPage.subtitle':
      'Crie novos componentes de software com os templates padrão da organização',
    'templateListPage.pageTitle': 'Criar um novo componente',
    'templateListPage.templateGroups.defaultTitle': 'Templates',
    'templateListPage.templateGroups.otherTitle': 'Outros templates',
    'templateListPage.contentHeader.registerExistingButtonTitle':
      'Registrar componente existente',
    'templateListPage.contentHeader.supportButtonTitle':
      'Crie novos componentes de software com templates padrão. Templates diferentes criam tipos diferentes de componentes (serviços, sites, documentação…).',
    'templateListPage.additionalLinksForEntity.viewTechDocsTitle':
      'Ver documentação',
    'templateWizardPage.title': 'Criar um novo componente',
    'templateWizardPage.subtitle':
      'Crie novos componentes de software com os templates padrão da organização',
    'templateWizardPage.pageTitle': 'Criar um novo componente',
    'templateWizardPage.templateWithTitle': 'Criar {{templateTitle}}',
    'templateWizardPage.pageContextMenu.editConfigurationTitle':
      'Editar configuração',
    'templateEditorToolbar.customFieldExplorerTooltip':
      'Explorador de campos personalizados',
    'templateEditorToolbar.installedActionsDocumentationTooltip':
      'Documentação das ações instaladas',
    'templateEditorToolbar.templatingExtensionsDocumentationTooltip':
      'Documentação das extensões de templating',
    'templateEditorToolbar.addToCatalogButton': 'Publicar',
    'templateEditorToolbar.addToCatalogDialogTitle': 'Publicar alterações',
    'templateEditorToolbar.addToCatalogDialogContent.stepsIntroduction':
      'Siga as instruções abaixo para criar ou atualizar um template:',
    'templateEditorToolbar.addToCatalogDialogContent.stepsListItems':
      'Salve os arquivos do template em um diretório local\nAbra um pull request para um repositório git novo ou existente\nSe o template já existe, as mudanças aparecem no catálogo depois do merge do pull request\nSe for um template novo, siga a documentação abaixo para registrar o repositório no catálogo',
    'templateEditorToolbar.addToCatalogDialogActions.documentationButton':
      'Ir para a documentação',
    'templateEditorToolbarFileMenu.button': 'Arquivo',
    'templateEditorToolbarFileMenu.options.openDirectory':
      'Abrir diretório de template',
    'templateEditorToolbarFileMenu.options.createDirectory':
      'Criar diretório de template',
    'templateEditorToolbarFileMenu.options.closeEditor':
      'Fechar editor de templates',
    'templateEditorToolbarTemplatesMenu.button': 'Templates',
    'featuredTemplatesWidget.scrollPreviousButtonTitle': 'Templates anteriores',
    'featuredTemplatesWidget.scrollNextButtonTitle': 'Próximos templates',
    'featuredTemplatesWidget.errorMessage':
      'Não foi possível carregar os templates.',
    'featuredTemplatesWidget.errorRetryButtonTitle': 'Tentar de novo',
    'featuredTemplatesWidget.emptyMessage': 'Não há templates para mostrar.',
    'featuredTemplatesWidget.emptyBrowseAllButtonTitle':
      'Ver todos os templates',
  },
});
