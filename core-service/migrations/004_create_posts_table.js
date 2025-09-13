exports.up = function(knex) {
  return knex.schema.createTable('posts', function(table) {
    table.increments('id').primary();
    table.integer('user_id').unsigned().notNullable();
    table.text('content').notNullable();
    table.json('media_urls'); // Array of image/video URLs
    table.integer('likes_count').defaultTo(0);
    table.integer('comments_count').defaultTo(0);
    table.integer('shares_count').defaultTo(0);
    table.enum('visibility', ['public', 'connections', 'private']).defaultTo('public');
    table.enum('status', ['active', 'deleted', 'draft']).defaultTo('active');
    table.timestamps(true, true);
    
    table.foreign('user_id').references('users.id').onDelete('CASCADE');
    table.index(['user_id', 'status', 'created_at']);
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('posts');
};
