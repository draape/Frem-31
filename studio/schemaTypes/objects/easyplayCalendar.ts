import {defineType, defineField} from 'sanity'
import {EasyplayCalendarIcon} from './icons'

// Kept in step with `PITCHES` in the web's `CalendarEmbed`, which maps each
// value to its EasyPlay stadium and iframe title.
const pitches = [
  {title: 'Frembanen (kunstgress)', value: 'frembanen'},
  {title: 'Fremhuset', value: 'fremhuset'},
]

/**
 * An EasyPlay booking calendar for one of the club's pitches. The editor only
 * picks the pitch; the embed URL, height and fallback live in the web's
 * `CalendarEmbed`.
 */
export const easyplayCalendar = defineType({
  name: 'easyplayCalendar',
  title: 'Booking calendar (EasyPlay)',
  type: 'object',
  icon: EasyplayCalendarIcon,
  fields: [
    defineField({
      name: 'pitch',
      title: 'Pitch',
      type: 'string',
      // Blocks added before this field have no value; the web treats that as
      // Frembanen, which is all the block could show at the time.
      initialValue: 'frembanen',
      options: {list: pitches, layout: 'radio'},
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    select: {pitch: 'pitch'},
    prepare({pitch}) {
      const title = pitches.find((p) => p.value === (pitch ?? 'frembanen'))?.title
      return {title: 'Booking calendar (EasyPlay)', subtitle: title}
    },
  },
})
