export default {
  layout: 'article.njk',
  tags: ['posts'],
  kind: 'post',
  permalink: data => `/blog/${data.page.fileSlug}/`
};
