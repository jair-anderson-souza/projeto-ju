const { driver } = require('../config/database');
const logger = require('../config/logger');

class GraphService {
  // User operations
  static async createUser(userData) {
    const session = driver.session();
    try {
      const query = `
        MERGE (u:User {id: $id})
        SET u.email = $email,
            u.firstName = $firstName,
            u.lastName = $lastName,
            u.headline = $headline,
            u.location = $location,
            u.industry = $industry,
            u.createdAt = datetime()
        RETURN u
      `;
      
      const result = await session.run(query, userData);
      return result.records[0]?.get('u').properties;
    } finally {
      await session.close();
    }
  }

  static async createCompany(companyData) {
    const session = driver.session();
    try {
      const query = `
        MERGE (c:Company {id: $id})
        SET c.name = $name,
            c.description = $description,
            c.industry = $industry,
            c.location = $location,
            c.createdAt = datetime()
        RETURN c
      `;
      
      const result = await session.run(query, companyData);
      return result.records[0]?.get('c').properties;
    } finally {
      await session.close();
    }
  }

  static async createSkill(skillName) {
    const session = driver.session();
    try {
      const query = `
        MERGE (s:Skill {name: $name})
        SET s.createdAt = coalesce(s.createdAt, datetime())
        RETURN s
      `;
      
      const result = await session.run(query, { name: skillName });
      return result.records[0]?.get('s').properties;
    } finally {
      await session.close();
    }
  }

  // Connection operations
  static async connectUsers(fromUserId, toUserId) {
    const session = driver.session();
    try {
      const query = `
        MATCH (u1:User {id: $fromUserId})
        MATCH (u2:User {id: $toUserId})
        MERGE (u1)-[r:CONNECTED_TO]-(u2)
        SET r.connectedAt = datetime()
        RETURN r
      `;
      
      const result = await session.run(query, { fromUserId, toUserId });
      return result.records[0]?.get('r').properties;
    } finally {
      await session.close();
    }
  }

  static async followCompany(userId, companyId) {
    const session = driver.session();
    try {
      const query = `
        MATCH (u:User {id: $userId})
        MATCH (c:Company {id: $companyId})
        MERGE (u)-[r:FOLLOWS]->(c)
        SET r.followedAt = datetime()
        RETURN r
      `;
      
      const result = await session.run(query, { userId, companyId });
      return result.records[0]?.get('r').properties;
    } finally {
      await session.close();
    }
  }

  static async endorseSkill(userId, skillName, endorsedUserId) {
    const session = driver.session();
    try {
      const query = `
        MATCH (u1:User {id: $userId})
        MATCH (u2:User {id: $endorsedUserId})
        MERGE (s:Skill {name: $skillName})
        MERGE (u2)-[r1:HAS_SKILL]->(s)
        MERGE (u1)-[r2:ENDORSED {skillName: $skillName, endorsedUserId: $endorsedUserId}]->(u2)
        SET r2.endorsedAt = datetime(),
            r1.endorsements = coalesce(r1.endorsements, 0) + 1
        RETURN r2
      `;
      
      const result = await session.run(query, { userId, skillName, endorsedUserId });
      return result.records[0]?.get('r2').properties;
    } finally {
      await session.close();
    }
  }

  static async addWorkExperience(userId, companyId, position, startDate, endDate = null) {
    const session = driver.session();
    try {
      const query = `
        MATCH (u:User {id: $userId})
        MATCH (c:Company {id: $companyId})
        CREATE (u)-[r:WORKED_AT]->(c)
        SET r.position = $position,
            r.startDate = date($startDate),
            r.endDate = CASE WHEN $endDate IS NOT NULL THEN date($endDate) ELSE null END,
            r.createdAt = datetime()
        RETURN r
      `;
      
      const result = await session.run(query, { userId, companyId, position, startDate, endDate });
      return result.records[0]?.get('r').properties;
    } finally {
      await session.close();
    }
  }

  // Query operations
  static async getConnectionSuggestions(userId, limit = 10) {
    const session = driver.session();
    try {
      // Find friends of friends who are not already connected
      const query = `
        MATCH (u:User {id: $userId})-[:CONNECTED_TO]-(friend:User)-[:CONNECTED_TO]-(suggestion:User)
        WHERE suggestion.id <> $userId 
        AND NOT (u)-[:CONNECTED_TO]-(suggestion)
        WITH suggestion, count(DISTINCT friend) as mutualFriends
        ORDER BY mutualFriends DESC
        LIMIT $limit
        RETURN suggestion.id as id, 
               suggestion.firstName as firstName,
               suggestion.lastName as lastName,
               suggestion.headline as headline,
               suggestion.industry as industry,
               mutualFriends
      `;
      
      const result = await session.run(query, { userId, limit });
      return result.records.map(record => ({
        id: record.get('id'),
        firstName: record.get('firstName'),
        lastName: record.get('lastName'),
        headline: record.get('headline'),
        industry: record.get('industry'),
        mutualFriends: record.get('mutualFriends').toNumber()
      }));
    } finally {
      await session.close();
    }
  }

  static async findShortestPath(fromUserId, toUserId) {
    const session = driver.session();
    try {
      const query = `
        MATCH (u1:User {id: $fromUserId}), (u2:User {id: $toUserId})
        MATCH path = shortestPath((u1)-[:CONNECTED_TO*]-(u2))
        RETURN nodes(path) as path, length(path) as pathLength
      `;
      
      const result = await session.run(query, { fromUserId, toUserId });
      if (result.records.length === 0) return null;
      
      const record = result.records[0];
      const pathNodes = record.get('path');
      const pathLength = record.get('pathLength').toNumber();
      
      return {
        pathLength,
        path: pathNodes.map(node => ({
          id: node.properties.id,
          firstName: node.properties.firstName,
          lastName: node.properties.lastName,
          headline: node.properties.headline
        }))
      };
    } finally {
      await session.close();
    }
  }

  static async getPeopleYouMayKnow(userId, limit = 10) {
    const session = driver.session();
    try {
      // Complex query combining multiple factors
      const query = `
        MATCH (u:User {id: $userId})
        
        // Same company connections
        OPTIONAL MATCH (u)-[:WORKED_AT]->(c:Company)<-[:WORKED_AT]-(colleague:User)
        WHERE colleague.id <> $userId AND NOT (u)-[:CONNECTED_TO]-(colleague)
        
        // Same industry
        OPTIONAL MATCH (sameIndustry:User)
        WHERE sameIndustry.industry = u.industry 
        AND sameIndustry.id <> $userId 
        AND NOT (u)-[:CONNECTED_TO]-(sameIndustry)
        
        // Same location
        OPTIONAL MATCH (sameLocation:User)
        WHERE sameLocation.location = u.location 
        AND sameLocation.id <> $userId 
        AND NOT (u)-[:CONNECTED_TO]-(sameLocation)
        
        // Common skills
        OPTIONAL MATCH (u)-[:HAS_SKILL]->(skill:Skill)<-[:HAS_SKILL]-(skillMatch:User)
        WHERE skillMatch.id <> $userId AND NOT (u)-[:CONNECTED_TO]-(skillMatch)
        
        WITH collect(DISTINCT colleague) + collect(DISTINCT sameIndustry) + 
             collect(DISTINCT sameLocation) + collect(DISTINCT skillMatch) as suggestions
        
        UNWIND suggestions as suggestion
        WITH suggestion, 
             CASE WHEN suggestion IS NOT NULL THEN 1 ELSE 0 END as score
        WHERE suggestion IS NOT NULL
        
        RETURN DISTINCT suggestion.id as id,
               suggestion.firstName as firstName,
               suggestion.lastName as lastName,
               suggestion.headline as headline,
               suggestion.industry as industry,
               sum(score) as relevanceScore
        ORDER BY relevanceScore DESC
        LIMIT $limit
      `;
      
      const result = await session.run(query, { userId, limit });
      return result.records.map(record => ({
        id: record.get('id'),
        firstName: record.get('firstName'),
        lastName: record.get('lastName'),
        headline: record.get('headline'),
        industry: record.get('industry'),
        relevanceScore: record.get('relevanceScore').toNumber()
      }));
    } finally {
      await session.close();
    }
  }

  static async getConnectionCount(userId) {
    const session = driver.session();
    try {
      const query = `
        MATCH (u:User {id: $userId})-[:CONNECTED_TO]-(connected:User)
        RETURN count(connected) as connectionCount
      `;
      
      const result = await session.run(query, { userId });
      return result.records[0]?.get('connectionCount').toNumber() || 0;
    } finally {
      await session.close();
    }
  }

  static async getMutualConnections(userId1, userId2) {
    const session = driver.session();
    try {
      const query = `
        MATCH (u1:User {id: $userId1})-[:CONNECTED_TO]-(mutual:User)-[:CONNECTED_TO]-(u2:User {id: $userId2})
        WHERE u1.id <> u2.id
        RETURN mutual.id as id,
               mutual.firstName as firstName,
               mutual.lastName as lastName,
               mutual.headline as headline
      `;
      
      const result = await session.run(query, { userId1, userId2 });
      return result.records.map(record => ({
        id: record.get('id'),
        firstName: record.get('firstName'),
        lastName: record.get('lastName'),
        headline: record.get('headline')
      }));
    } finally {
      await session.close();
    }
  }

  static async getAffinityRanking(userId, limit = 20) {
    const session = driver.session();
    try {
      const query = `
        MATCH (u:User {id: $userId})
        MATCH (other:User)
        WHERE other.id <> $userId AND NOT (u)-[:CONNECTED_TO]-(other)
        
        // Calculate affinity based on multiple factors
        OPTIONAL MATCH (u)-[:CONNECTED_TO]-(mutual:User)-[:CONNECTED_TO]-(other)
        WITH u, other, count(DISTINCT mutual) as mutualConnections
        
        OPTIONAL MATCH (u)-[:HAS_SKILL]->(skill:Skill)<-[:HAS_SKILL]-(other)
        WITH u, other, mutualConnections, count(DISTINCT skill) as commonSkills
        
        OPTIONAL MATCH (u)-[:WORKED_AT]->(company:Company)<-[:WORKED_AT]-(other)
        WITH u, other, mutualConnections, commonSkills, count(DISTINCT company) as commonCompanies
        
        WITH other,
             (mutualConnections * 3 + commonSkills * 2 + commonCompanies * 4 + 
              CASE WHEN other.industry = u.industry THEN 2 ELSE 0 END +
              CASE WHEN other.location = u.location THEN 1 ELSE 0 END) as affinityScore
        
        WHERE affinityScore > 0
        
        RETURN other.id as id,
               other.firstName as firstName,
               other.lastName as lastName,
               other.headline as headline,
               other.industry as industry,
               affinityScore
        ORDER BY affinityScore DESC
        LIMIT $limit
      `;
      
      const result = await session.run(query, { userId, limit });
      return result.records.map(record => ({
        id: record.get('id'),
        firstName: record.get('firstName'),
        lastName: record.get('lastName'),
        headline: record.get('headline'),
        industry: record.get('industry'),
        affinityScore: record.get('affinityScore').toNumber()
      }));
    } finally {
      await session.close();
    }
  }
}

module.exports = GraphService;
