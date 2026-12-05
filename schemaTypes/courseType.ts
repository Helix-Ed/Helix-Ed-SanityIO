import {defineField, defineType} from 'sanity'

export const courseType = defineType({
  name: 'course',
  title: 'Course',
  type: 'document',
  fields: [
    {
      name: 'title',
      title: 'Title',
      type: 'string',
        validation: (rule) => rule.required(),
    },
    defineField({
      name: 'slug',
      type: 'slug',
      options: {source: 'title'},
      validation: (rule) => rule.required(),
    }),
    {
      name: 'season',
      title: 'Season',
      type: 'string',
    },
    {
      name: 'subject',
      title: 'Subject',
      type: 'string',
      validation: (rule) => rule.required(),
    },
    {
      name: 'description',
      title: 'Description',
      type: 'text',
    },
    {
        name: 'featured',
        title: 'Featured (Latest)',
        type: 'boolean',
        initialValue: false,
        description: 'Mark this as the featured/latest course for this subject.',
        validation: Rule =>
        Rule.custom(async (featured, context) => {
            if (!featured) return true;
            const { document, getClient } = context;
            if (!document || !document.subject) return 'Subject is required to check for featured uniqueness.';
            const client = getClient({ apiVersion: '2024-01-01' });
            const id = document._id;
            const publishedId = id?.replace(/^drafts\./, '');
            const query = `*[_type == "course" && subject == $subject && featured == true && !(_id in [$draftId, $publishedId])][0]{_id, slug, title}`;
            const params = { subject: document.subject, draftId: id, publishedId };
            const existing = await client.fetch(query, params);
            return existing
            ? 'Another course for this subject is already featured: ' + (existing.slug?.current || existing.title || existing._id)
            : true;
        }),
    },
    {
        name: 'instructors',
        title: 'Instructors',
        type: 'array',
        of: [{ type: 'string' }],
        description: 'Names of instructors for this course',
        validation: rule => rule.required().min(1),
    },
    {
      name: 'registrationForm',
      title: 'Registration Form',
      type: 'url',
    },
    {
      name: 'syllabus',
      title: 'Syllabus',
      type: 'url',
    },
    {
      name: 'studentDescription',
      title: 'Student Description',
      type: 'string',
    },
    {
      name: 'tuition',
      title: 'Tuition',
      type: 'number',
    },
    {
      name: 'poster',
      title: 'Poster Image',
      type: 'image',
      options: {
        hotspot: true, // Allows for cropping and focus
      },
    },
    {
      name: 'dates',
      title: 'Dates',
      type: 'string',
    },
    {
      name: 'dateRange',
      title: 'Date Range',
      type: 'string',
      description:
        "Optional, e.g. 'Jun 8 – Jul 30, 2026'. When set, the course page shows this (with Class Time) instead of the full Dates text.",
    },
    {
      name: 'classTime',
      title: 'Class Time',
      type: 'string',
      description:
        "Optional, e.g. '9:30–10:30 pm PST'. When set, the course page shows this instead of the full Dates text.",
    },
    {
      name: 'content',
      title: 'Content',
      type: 'text',
    },
    {
      name: 'registrationOpen',
      title: 'Registration Open',
      type: 'boolean',
      initialValue: true,
    },
    {
      name: 'refundPolicy',
      title: 'Refund Policy',
      type: 'string',
      description: 'Refund policy for this course',
    },
    {
      name: 'classFormat',
      title: 'Class Format',
      type: 'string',
      description: 'Format of the class (e.g., online, in-person, hybrid)',
    },
    defineField({
      name: 'gradeLevel',
      title: 'Grade Level (chip)',
      type: 'string',
      description: "Short chip shown on course cards and the course page, e.g. 'Grade 7+'.",
    }),
    defineField({
      name: 'classCount',
      title: 'Class Count',
      type: 'number',
      description: "Total number of classes, shown as a chip, e.g. 24 -> '24 classes'.",
      validation: (rule) => rule.integer().min(1),
    }),
    defineField({
      name: 'meetingDays',
      title: 'Meeting Days',
      type: 'string',
      description: "Short meeting days text, e.g. 'Mon, Tue & Thu' or 'Thu & Sun'.",
    }),
    defineField({
      name: 'summary',
      title: 'Summary',
      type: 'text',
      rows: 2,
      description: "One-sentence short description used on course cards and the 'About this course' intro. Wrap a few words in **double asterisks** to make them bold, e.g. 'Intro **high-school mechanics**, similar to AP Physics 1.'",
    }),
    defineField({
      name: 'prerequisites',
      title: 'Prerequisites',
      type: 'string',
      description: "Shown under 'Who' on the course page, e.g. 'Basic algebra recommended'. Leave empty to hide.",
    }),
    defineField({
      name: 'level',
      title: 'Level',
      type: 'string',
      description: "Shown in the 'Level' tile on the course page, e.g. 'AP Physics 1 / C: Mechanics'. Leave empty to hide the tile.",
    }),
  ],
  preview: {
    select: {
      title: 'slug.current', // Use the slug as the main label
      subtitle: 'title',     // Optionally show the title as a subtitle
      media: 'poster',       // Show the poster image in the preview
    },
    prepare(selection) {
      const {title, subtitle, media} = selection
      return {
        title: title || '(no slug)',
        subtitle: subtitle,
        media: media,
      }
    }
  }
});
