export default {
  layout: 'article.njk',
  tags: ['projects'],
  kind: 'project',
  permalink: data => `/projects/${data.page.fileSlug}/`
};
