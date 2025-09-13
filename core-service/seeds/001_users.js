const bcrypt = require('bcryptjs');

exports.seed = async function(knex) {
  // Deletes ALL existing entries
  await knex('user_skills').del();
  await knex('messages').del();
  await knex('comments').del();
  await knex('posts').del();
  await knex('jobs').del();
  await knex('companies').del();
  await knex('users').del();

  const hashedPassword = await bcrypt.hash('password123', 12);

  // Inserts seed entries for users
  const users = await knex('users').insert([
    {
      email: 'john.doe@example.com',
      password: hashedPassword,
      first_name: 'John',
      last_name: 'Doe',
      headline: 'Software Engineer at TechCorp',
      summary: 'Experienced software engineer with 5+ years in full-stack development.',
      location: 'San Francisco, CA',
      industry: 'Technology'
    },
    {
      email: 'jane.smith@example.com',
      password: hashedPassword,
      first_name: 'Jane',
      last_name: 'Smith',
      headline: 'Product Manager at InnovateInc',
      summary: 'Product leader focused on user experience and growth.',
      location: 'New York, NY',
      industry: 'Technology'
    },
    {
      email: 'mike.johnson@example.com',
      password: hashedPassword,
      first_name: 'Mike',
      last_name: 'Johnson',
      headline: 'Marketing Director at GrowthCo',
      summary: 'Digital marketing expert with expertise in B2B growth.',
      location: 'Austin, TX',
      industry: 'Marketing'
    }
  ]);

  console.log('Users seeded:', users.length);
};
