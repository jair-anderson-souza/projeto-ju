const neo4j = require('neo4j-driver');
require('dotenv').config();

const uri = process.env.NEO4J_URI || 'bolt://localhost:7687';
const user = process.env.NEO4J_USER || 'neo4j';
const password = process.env.NEO4J_PASSWORD || 'neo4jpassword';

const driver = neo4j.driver(uri, neo4j.auth.basic(user, password));

// Test connection
const testConnection = async () => {
  const session = driver.session();
  try {
    await session.run('RETURN 1');
    console.log('✅ Neo4j connection successful');
  } catch (error) {
    console.error('❌ Neo4j connection failed:', error.message);
    throw error;
  } finally {
    await session.close();
  }
};

// Initialize constraints and indexes
const initializeDatabase = async () => {
  const session = driver.session();
  try {
    // Create constraints
    const constraints = [
      'CREATE CONSTRAINT user_id_unique IF NOT EXISTS FOR (u:User) REQUIRE u.id IS UNIQUE',
      'CREATE CONSTRAINT company_id_unique IF NOT EXISTS FOR (c:Company) REQUIRE c.id IS UNIQUE',
      'CREATE CONSTRAINT skill_name_unique IF NOT EXISTS FOR (s:Skill) REQUIRE s.name IS UNIQUE'
    ];

    for (const constraint of constraints) {
      try {
        await session.run(constraint);
      } catch (error) {
        if (!error.message.includes('already exists')) {
          console.error(`Error creating constraint: ${constraint}`, error);
        }
      }
    }

    // Create indexes
    const indexes = [
      'CREATE INDEX user_email IF NOT EXISTS FOR (u:User) ON (u.email)',
      'CREATE INDEX company_name IF NOT EXISTS FOR (c:Company) ON (c.name)',
      'CREATE INDEX skill_name IF NOT EXISTS FOR (s:Skill) ON (s.name)'
    ];

    for (const index of indexes) {
      try {
        await session.run(index);
      } catch (error) {
        if (!error.message.includes('already exists')) {
          console.error(`Error creating index: ${index}`, error);
        }
      }
    }

    console.log('✅ Neo4j database initialized');
  } catch (error) {
    console.error('❌ Failed to initialize Neo4j database:', error);
    throw error;
  } finally {
    await session.close();
  }
};

module.exports = {
  driver,
  testConnection,
  initializeDatabase
};
