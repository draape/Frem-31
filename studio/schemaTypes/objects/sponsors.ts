import {defineType, defineField, defineArrayMember} from 'sanity'
import {SponsorsIcon} from './icons'

/**
 * A row of sponsor and partner logos. Each logo can link to the sponsor's own
 * site.
 *
 * Logos deliberately skip the alt/decorative fields other images use: a logo's
 * accessible name is the organisation's name, so the web uses `name` as the
 * alt text rather than asking editors to type it twice.
 */
export const sponsors = defineType({
  name: 'sponsors',
  title: 'Sponsors',
  type: 'object',
  icon: SponsorsIcon,
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      description: 'Optional heading above the logos, e.g. "Våre sponsorer".',
    }),
    defineField({
      name: 'items',
      title: 'Sponsors',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'sponsor',
          title: 'Sponsor',
          type: 'object',
          fields: [
            defineField({
              name: 'name',
              title: 'Name',
              type: 'string',
              description: 'Also used as the logo’s alt text.',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'logo',
              title: 'Logo',
              type: 'image',
              description: 'Prefer a version made for light backgrounds.',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'url',
              title: 'Website',
              type: 'url',
              description: 'Optional. The logo links here, opening in a new tab.',
              validation: (rule) => rule.uri({scheme: ['http', 'https']}),
            }),
          ],
          preview: {
            select: {title: 'name', subtitle: 'url', media: 'logo'},
          },
        }),
      ],
      validation: (rule) => rule.required().min(1).error('Add at least one sponsor'),
    }),
  ],
  preview: {
    select: {title: 'title', items: 'items'},
    prepare({title, items}) {
      const count = Array.isArray(items) ? items.length : 0
      return {
        title: title || 'Sponsors',
        subtitle: `${count} ${count === 1 ? 'logo' : 'logos'}`,
      }
    },
  },
})
