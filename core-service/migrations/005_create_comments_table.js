exports.up = function(knex) {
  return knex.schema.createTable('comments', function(table) {
    table.increments('id').primary();
    table.integer('post_id').unsigned().notNullable();
    table.integer('user_id').unsigned().notNullable();
    table.integer('parent_id').unsigned(); // For nested comments
    table.text('content').notNullable();
    table.integer('likes_count').defaultTo(0);
    table.enum('status', ['active', 'deleted']).defaultTo('active');
    table.timestamps(true, true);
    
    table.foreign('post_id').references('posts.id').onDelete('CASCADE');
    table.foreign('user_id').references('users.id').onDelete('CASCADE');
    table.foreign('parent_id').references('comments.id').onDelete('CASCADE');
    table.index(['post_id', 'status', 'created_at']);
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('comments');
};
