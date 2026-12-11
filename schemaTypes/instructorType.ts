import {defineField, defineType, type ValidationContext} from 'sanity'

// One person on the HelixEd or BioBrawl team. The document type stays named
// 'instructor' so existing entries and website queries keep working; the Studio
// title says 'Team Member' because not everyone here teaches.
//
// Roles work like filters: one 'Roles' list holds every role a person has
// (Teacher, TA, Mascot, BioBrawl Committee, Question Writer, Web Developer, ...),
// any number of them, and a new person starts with none. Nobody is an instructor
// by default. Teaching fields (school, subjects, bio) are required only when the
// list includes the 'Teacher' or 'TA' role.
//
// The old 'HelixEd Role' string and 'BioBrawl Roles' list are hidden but kept, so
// websites still reading them keep working until they move to 'roles'; the
// migration in migrations/unify-roles.mjs copies them into 'roles'.

type RoleRef = {_ref?: string}
type PersonDoc = {roles?: RoleRef[]}

const TEACHING_TITLES = ['Teacher', 'TA']

// Does this person hold a teaching role? Roles are references, so the titles are
// looked up; a missing or unpublished role simply does not count.
async function teaches(context: ValidationContext): Promise<boolean> {
  const ids = ((context.document as PersonDoc | undefined)?.roles ?? [])
    .map((r) => r?._ref)
    .filter(Boolean)
  if (!ids.length) return false
  const client = context.getClient({apiVersion: '2024-01-01'})
  return client.fetch<boolean>('count(*[_id in $ids && title in $titles]) > 0', {
    ids,
    titles: TEACHING_TITLES,
  })
}

const requiredForTeaching = (message: string) => async (value: unknown, context: ValidationContext) => {
  const filled = Array.isArray(value) ? value.length > 0 : Boolean(value)
  return filled || !(await teaches(context)) ? true : message
}

export const instructorType = defineType({
  name: 'instructor',
  title: 'Team Member',
  type: 'document',
  fields: [
    {
      name: 'name',
      title: 'Name',
      type: 'string',
      validation: rule => rule.required(),
    },
    {
      name: 'school',
      title: 'School',
      type: 'string',
      validation: rule => rule.custom(requiredForTeaching('Required for Teachers and TAs')),
    },
    {
      name: 'schoolShort',
      title: 'School (short)',
      type: 'string',
      description: "Short school name for team cards, e.g. 'UC Berkeley'.",
    },
    {
        name: 'subjects',
        title: 'Subjects',
        type: 'array',
        of: [{ type: 'string' }],
        validation: rule =>
          rule.custom(requiredForTeaching('At least one subject is required for Teachers and TAs')),
    },
    defineField({
      name: 'roles',
      title: 'Roles',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'biobrawlRole'}]}],
      description:
        "Every role this person has, as many as apply, or none. Pick existing roles or use 'Create new'. The websites filter and group people by these.",
      validation: (rule) => rule.unique(),
    }),
    // Old fields, kept hidden so live websites that still read them keep working.
    // Edit 'Roles' instead; these are cleared once both websites read 'roles'.
    {
      name: 'role',
      title: 'HelixEd Role (old)',
      type: 'string',
      hidden: true,
    },
    defineField({
      name: 'biobrawlRoles',
      title: 'BioBrawl Roles (old)',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'biobrawlRole'}]}],
      hidden: true,
    }),
    {
      name: 'officer',
      title: 'Officer',
      type: 'boolean',
      initialValue: false,
    },
    {
      name: 'additionalRole',
      title: 'Additional Role',
      type: 'string',
    },
    {
      name: 'sortOrder',
      title: 'Sort Order',
      type: 'number',
      description: 'Lower numbers appear first. If not set, this person will appear last.',
      initialValue: 999,
    },
    {
      name: 'bio',
      title: 'Bio',
      type: 'text',
      validation: rule => rule.custom(requiredForTeaching('Required for Teachers and TAs')),
    },
    defineField({
      name: 'achievements',
      title: 'Achievements',
      type: 'array',
      of: [{type: 'string'}],
      description: "2-3 short badges shown on the instructor card on the course page, e.g. 'USABO Semifinalist', 'AP Biology 5'.",
      validation: (rule) => rule.max(3),
    }),
    defineField({
      name: 'teamGroups',
      title: 'Team Groups (old)',
      type: 'array',
      of: [{type: 'string'}],
      description: "Replaced by 'Roles' above, which the websites read. Move any value here into Roles, then clear this field.",
      options: {
        list: [{title: 'BioBrawl Committee', value: 'biobrawlCommittee'}],
      },
      // Shown only while a document still holds an old value, so it can be moved.
      hidden: ({document}) => !(Array.isArray(document?.teamGroups) && document.teamGroups.length > 0),
    }),
    defineField({
      name: 'pastMember',
      title: 'Past Member',
      type: 'boolean',
      initialValue: false,
      description: "Moves this person to the About page 'Past Members' tab and out of the current tabs, and off the BioBrawl team sections.",
    }),
    {
      name: 'image',
      title: 'Image',
      type: 'image',
      validation: rule => rule.required(),

      options: {
        hotspot: true, // Enables image cropping in the Sanity Studio
      },
      fields: [
        {
          name: 'alt',
          title: 'Alt Text',
          type: 'string',
          options: {
            isHighlighted: true, // Marks as important
          },
        },
      ],
    },
  ],
  preview: {
    select: {
      title: 'name',
      r0: 'roles.0.title',
      r1: 'roles.1.title',
      r2: 'roles.2.title',
      media: 'image',
    },
    prepare: ({title, r0, r1, r2, media}) => ({
      title,
      subtitle: [r0, r1, r2].filter(Boolean).join(', ') || 'No role',
      media,
    }),
  },
});
