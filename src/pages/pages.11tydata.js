export default {
  layout: 'article.njk',
  tags: ['pages'],
  kind: 'page',
  permalink: data => `/${data.page.fileSlug}/`
};
