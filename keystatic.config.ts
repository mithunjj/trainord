import { collection, config, fields, singleton } from '@keystatic/core';

// Keep in sync with src/content.config.ts — change both together.
// GitHub repository edited in production. Set this once the repo exists.
const GITHUB_REPO = 'mithunjj/trainord' as const;

const mdxBody = (label = 'Body') =>
  fields.mdx({
    label,
    extension: 'mdx',
    options: { image: { directory: 'src/assets/blog', publicPath: '../../assets/blog/' } },
  });

const numbered = (label: string) =>
  fields.array(
    fields.object({ title: fields.text({ label: 'Title' }), body: fields.text({ label: 'Body', multiline: true }) }),
    { label, itemLabel: (p) => p.fields.title.value },
  );

export default config({
  storage: import.meta.env.DEV ? { kind: 'local' } : { kind: 'github', repo: GITHUB_REPO },
  ui: { brand: { name: 'Trainord' } },
  collections: {
    blog: collection({
      label: 'Blog posts',
      slugField: 'title',
      path: 'src/content/blog/*',
      entryLayout: 'content',
      format: { contentField: 'content' },
      columns: ['title', 'pubDate'],
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        description: fields.text({
          label: 'Description',
          multiline: true,
          validation: { length: { min: 1, max: 200 } },
        }),
        pubDate: fields.date({ label: 'Published', validation: { isRequired: true } }),
        updatedDate: fields.date({ label: 'Updated' }),
        tags: fields.array(fields.text({ label: 'Tag' }), { label: 'Tags', itemLabel: (p) => p.value }),
        heroImage: fields.image({
          label: 'Hero image',
          directory: 'src/assets/blog',
          publicPath: '../../assets/blog/',
        }),
        heroImageAlt: fields.text({ label: 'Hero image alt text (required with an image)' }),
        author: fields.relationship({ label: 'Author', collection: 'team', validation: { isRequired: true } }),
        draft: fields.checkbox({ label: 'Draft', defaultValue: false }),
        canonicalUrl: fields.url({ label: 'Canonical URL override' }),
        content: mdxBody('Content'),
      },
    }),
    team: collection({
      label: 'Team',
      slugField: 'name',
      path: 'src/content/team/*',
      format: { data: 'yaml' },
      schema: {
        name: fields.slug({ name: { label: 'Name' } }),
        role: fields.text({ label: 'Role' }),
        bio: fields.text({ label: 'Bio', multiline: true }),
        photo: fields.image({ label: 'Photo', directory: 'src/assets/team', publicPath: '../../assets/team/' }),
        photoAlt: fields.text({ label: 'Photo alt text (required with a photo)' }),
        quote: fields.text({ label: 'Why I built Trainord (founder only)', multiline: true }),
        links: fields.array(
          fields.object({
            label: fields.text({ label: 'Label' }),
            href: fields.url({ label: 'URL', validation: { isRequired: true } }),
          }),
          { label: 'Links', itemLabel: (p) => p.fields.label.value },
        ),
      },
    }),
    tracks: collection({
      label: 'Training tracks',
      slugField: 'title',
      path: 'src/content/tracks/*',
      format: { contentField: 'content' },
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        audience: fields.text({ label: 'Audience' }),
        summary: fields.text({ label: 'Summary', multiline: true }),
        minutes: fields.text({ label: 'Minutes' }),
        order: fields.integer({ label: 'Order', defaultValue: 0 }),
        outcomes: fields.array(fields.text({ label: 'Outcome' }), { label: 'Outcomes', itemLabel: (p) => p.value }),
        content: mdxBody('Description'),
      },
    }),
    faqs: collection({
      label: 'FAQs',
      slugField: 'question',
      path: 'src/content/faqs/*',
      format: { data: 'yaml' },
      schema: {
        question: fields.slug({ name: { label: 'Question' } }),
        answer: fields.text({ label: 'Answer', multiline: true }),
        order: fields.integer({ label: 'Order', defaultValue: 0 }),
        openByDefault: fields.checkbox({ label: 'Open by default', defaultValue: false }),
      },
    }),
    pages: collection({
      label: 'Pages',
      slugField: 'title',
      path: 'src/content/pages/*',
      entryLayout: 'content',
      format: { contentField: 'content' },
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        description: fields.text({ label: 'Description', multiline: true }),
        updatedDate: fields.date({ label: 'Updated' }),
        content: mdxBody('Content'),
      },
    }),
    testimonials: collection({
      label: 'Testimonials (real ones only)',
      slugField: 'name',
      path: 'src/content/testimonials/*',
      format: { data: 'yaml' },
      schema: {
        name: fields.slug({ name: { label: 'Name' } }),
        quote: fields.text({ label: 'Quote', multiline: true }),
        role: fields.text({ label: 'Role' }),
        business: fields.text({ label: 'Business' }),
        photo: fields.image({
          label: 'Photo',
          directory: 'src/assets/testimonials',
          publicPath: '../../assets/testimonials/',
        }),
        photoAlt: fields.text({ label: 'Photo alt text (required with a photo)' }),
      },
    }),
  },
  singletons: {
    home: singleton({
      label: 'Homepage copy',
      path: 'src/content/settings/home',
      format: { data: 'yaml' },
      schema: {
        pill: fields.text({ label: 'Pilot pill text' }),
        heroTitle: fields.text({ label: 'Hero heading (before highlight)' }),
        heroHighlight: fields.text({ label: 'Hero highlighted words' }),
        heroLead: fields.text({ label: 'Hero lead', multiline: true }),
        audienceLine: fields.text({ label: 'Audience line' }),
        problemTitle: fields.text({ label: 'Problem heading' }),
        problems: numbered('Problems'),
        getsTitle: fields.text({ label: 'What you get heading' }),
        getsLead: fields.text({ label: 'What you get lead', multiline: true }),
        gets: numbered('What you get items'),
        stepsTitle: fields.text({ label: 'How it works heading' }),
        steps: numbered('Steps'),
        tracksTitle: fields.text({ label: 'Tracks heading' }),
        tracksLead: fields.text({ label: 'Tracks lead' }),
        finalTitle: fields.text({ label: 'Final CTA heading (before highlight)' }),
        finalHighlight: fields.text({ label: 'Final CTA highlighted words' }),
        finalLead: fields.text({ label: 'Final CTA lead' }),
      },
    }),
    pilot: singleton({
      label: 'Pilot terms',
      path: 'src/content/settings/pilot',
      format: { data: 'yaml' },
      schema: {
        title: fields.text({ label: 'Heading' }),
        lead: fields.text({ label: 'Lead', multiline: true }),
        terms: fields.array(
          fields.object({ label: fields.text({ label: 'Label' }), value: fields.text({ label: 'Value' }) }),
          { label: 'Terms', itemLabel: (p) => p.fields.label.value },
        ),
        replyTime: fields.text({ label: 'Reply time (working days)' }),
        paymentNote: fields.text({ label: 'Payment note' }),
        afterPilot: fields.text({ label: 'What happens after the pilot', multiline: true }),
      },
    }),
  },
});
