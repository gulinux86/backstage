import { createTranslationMessages } from '@backstage/frontend-plugin-api';
import { platformTranslationRef } from '../platformTranslation';

export default createTranslationMessages({
  ref: platformTranslationRef,
  full: true,
  messages: {
    'nav.menu': 'Menu',
    'nav.search': 'Buscar',
    'nav.home': 'Início',
    'nav.catalog': 'Catálogo',
    'nav.create': 'Criar',
    'nav.platform': 'Plataforma',
    'nav.scorecards': 'Scorecards',
    'nav.kiali': 'Service mesh',
    'nav.costs': 'Custos',
    'nav.apis': 'APIs',
    'nav.docs': 'Documentação',
    'nav.tools': 'Ferramentas',
    'nav.settings': 'Configurações',
    'nav.language': 'Idioma',
    'greeting.morning': 'Bom dia, {{name}}',
    'greeting.afternoon': 'Boa tarde, {{name}}',
    'greeting.evening': 'Boa noite, {{name}}',
    'greeting.subtitle':
      'O portal de desenvolvimento da plataforma EKS: serviços, deploys, mesh e documentação em um só lugar.',
    'quickActions.title': 'Ações rápidas',
    'quickActions.newService': 'Novo serviço',
    'quickActions.newServiceDescription':
      'Repositório, pipeline, deploy e rota, de ponta a ponta',
    'quickActions.resources': 'Ajustar recursos',
    'quickActions.resourcesDescription':
      'CPU, memória e autoscaling de um serviço',
    'quickActions.secret': 'Adicionar segredo',
    'quickActions.secretDescription':
      'Disponibilizar um valor do Secrets Manager para um serviço',
    'quickActions.allTemplates': 'Todos os templates',
    'tools.title': 'Ferramentas da plataforma',
    'tools.hint':
      'Acessadas por port-forward: rode o comando primeiro e depois abra o link.',
    'tools.argocd': 'Argo CD — deploys e sync',
    'tools.grafana': 'Grafana — dashboards',
    'tools.kiali': 'Kiali — service mesh',
    'tools.prometheus': 'Prometheus — métricas',
    'tools.copy': 'Copiar comando',
    'tools.copied': 'Copiado',
    'repositories.title': 'Repositórios da plataforma',
    'repositories.eks-terraform':
      'O cluster e a infraestrutura AWS (Terraform)',
    'repositories.platform-gitops': 'Tudo que estende o cluster, e os tenants',
    'repositories.app-gitops': 'Como cada aplicação roda',
    'repositories.ci-templates':
      'CI compartilhada: setup do Terraform e releases de serviços',
    'repositories.backstage': 'Este portal',
    'repositories.catalog': 'Catálogo',
    'repositories.github': 'GitHub',
    'docs.title': 'Documentação',
    'docs.readme': 'Visão geral da plataforma',
    'docs.architecture': 'Arquitetura e trade-offs',
    'docs.upgrading': 'Upgrade do EKS',
    'docs.platformGitops': 'Componentes e onboarding',
    'docs.appGitops': 'O chart de serviço',
    'docs.allDocs': 'Toda a documentação',
    'health.title': 'Saúde da plataforma',
    'health.healthy':
      '{{healthy}} de {{total}} aplicações do Argo CD Synced e Healthy',
    'health.allGood': 'Tudo Synced e Healthy.',
    'health.problems': 'Precisa de atenção',
    'health.unavailable':
      'Não foi possível acessar o Argo CD. O cluster está no ar?',
    'health.open': 'Abrir no Argo CD',
    'starred.title': 'Seus favoritos',
    'starred.empty':
      'Marque um serviço com estrela no catálogo para mantê-lo aqui.',
    'recent.title': 'Visitados recentemente',
    'recent.empty': 'As páginas que você visitar aparecem aqui.',
  },
});
