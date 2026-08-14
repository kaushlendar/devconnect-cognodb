require("dotenv").config();

const driver = require("../config/database");

const developers = [
  {
    id: "dev-001",
    name: "Aarav Sharma",
    location: "Bengaluru",
    experience: 2
  },
  {
    id: "dev-002",
    name: "Priya Singh",
    location: "Hyderabad",
    experience: 3
  },
  {
    id: "dev-003",
    name: "Rahul Verma",
    location: "Pune",
    experience: 4
  }
];

const skills = [
  "React",
  "JavaScript",
  "TypeScript",
  "Node.js",
  "Python",
  "SQL",
  "MongoDB"
];

const technologies = [
  "React",
  "Node.js",
  "MySQL",
  "MongoDB",
  "Express.js",
  "Python"
];

const projects = [
  {
    id: "project-001",
    name: "Quiz Management Platform",
    description: "Online quiz and assessment platform"
  },
  {
    id: "project-002",
    name: "Insurance Policy Management",
    description: "Policy, premium and claim management system"
  },
  {
    id: "project-003",
    name: "AI Code Review",
    description: "Application for automated code review"
  }
];

const companies = [
  {
    id: "company-001",
    name: "TechNova",
    industry: "Software",
    location: "Bengaluru"
  },
  {
    id: "company-002",
    name: "CloudSphere",
    industry: "Cloud Computing",
    location: "Hyderabad"
  },
  {
    id: "company-003",
    name: "DataBridge",
    industry: "Data & AI",
    location: "Pune"
  }
];

async function seedDatabase() {
  const session = driver.session();

  try {
    console.log("🌱 Starting database seed...");

    // Clear existing graph
    await session.run(`
      MATCH (n)
      DETACH DELETE n
    `);

    console.log("🧹 Existing data cleared");

    // Create Developers
    await session.run(
      `
      UNWIND $developers AS developer
      CREATE (d:Developer {
        id: developer.id,
        name: developer.name,
        location: developer.location,
        experience: developer.experience
      })
      `,
      { developers }
    );

    // Create Skills
    await session.run(
      `
      UNWIND $skills AS skill
      CREATE (:Skill {name: skill})
      `,
      { skills }
    );

    // Create Technologies
    await session.run(
      `
      UNWIND $technologies AS technology
      CREATE (:Technology {name: technology})
      `,
      { technologies }
    );

    // Create Projects
    await session.run(
      `
      UNWIND $projects AS project
      CREATE (:Project {
        id: project.id,
        name: project.name,
        description: project.description
      })
      `,
      { projects }
    );

    // Create Companies
    await session.run(
      `
      UNWIND $companies AS company
      CREATE (:Company {
        id: company.id,
        name: company.name,
        industry: company.industry,
        location: company.location
      })
      `,
      { companies }
    );

    console.log("✅ Nodes created");

    // Developer → Skills
    await session.run(`
      MATCH (d:Developer {id: "dev-001"})
      MATCH (s:Skill)
      WHERE s.name IN ["React", "JavaScript", "TypeScript", "Node.js"]
      CREATE (d)-[:KNOWS]->(s)
    `);

    await session.run(`
      MATCH (d:Developer {id: "dev-002"})
      MATCH (s:Skill)
      WHERE s.name IN ["React", "Node.js", "SQL"]
      CREATE (d)-[:KNOWS]->(s)
    `);

    await session.run(`
      MATCH (d:Developer {id: "dev-003"})
      MATCH (s:Skill)
      WHERE s.name IN ["Python", "SQL", "MongoDB", "JavaScript"]
      CREATE (d)-[:KNOWS]->(s)
    `);

    // Developer → Projects
    await session.run(`
      MATCH (d:Developer {id: "dev-001"})
      MATCH (p:Project {id: "project-001"})
      CREATE (d)-[:BUILT]->(p)
    `);

    await session.run(`
      MATCH (d:Developer {id: "dev-001"})
      MATCH (p:Project {id: "project-003"})
      CREATE (d)-[:BUILT]->(p)
    `);

    await session.run(`
      MATCH (d:Developer {id: "dev-002"})
      MATCH (p:Project {id: "project-002"})
      CREATE (d)-[:BUILT]->(p)
    `);

    await session.run(`
      MATCH (d:Developer {id: "dev-003"})
      MATCH (p:Project {id: "project-003"})
      CREATE (d)-[:BUILT]->(p)
    `);

    // Project → Technologies
    await session.run(`
      MATCH (p:Project {id: "project-001"})
      MATCH (t:Technology)
      WHERE t.name IN ["React", "Node.js", "MySQL"]
      CREATE (p)-[:USES]->(t)
    `);

    await session.run(`
      MATCH (p:Project {id: "project-002"})
      MATCH (t:Technology)
      WHERE t.name IN ["React", "Node.js", "MySQL"]
      CREATE (p)-[:USES]->(t)
    `);

    await session.run(`
      MATCH (p:Project {id: "project-003"})
      MATCH (t:Technology)
      WHERE t.name IN ["React", "Node.js", "Python", "MongoDB"]
      CREATE (p)-[:USES]->(t)
    `);

    // Company → Required Skills
    await session.run(`
      MATCH (c:Company {id: "company-001"})
      MATCH (s:Skill)
      WHERE s.name IN ["React", "JavaScript", "TypeScript"]
      CREATE (c)-[:REQUIRES]->(s)
    `);

    await session.run(`
      MATCH (c:Company {id: "company-002"})
      MATCH (s:Skill)
      WHERE s.name IN ["React", "TypeScript", "Node.js"]
      CREATE (c)-[:REQUIRES]->(s)
    `);

    await session.run(`
      MATCH (c:Company {id: "company-003"})
      MATCH (s:Skill)
      WHERE s.name IN ["Python", "SQL", "MongoDB"]
      CREATE (c)-[:REQUIRES]->(s)
    `);

    console.log("🔗 Relationships created");

    // Verify graph
    const result = await session.run(`
      MATCH (a)-[r]->(b)
      RETURN labels(a) AS fromLabels,
             type(r) AS relationship,
             labels(b) AS toLabels,
             count(*) AS count
      ORDER BY relationship
    `);

    console.log("\n📊 Graph summary:");

    result.records.forEach((record) => {
      console.log({
        from: record.get("fromLabels"),
        relationship: record.get("relationship"),
        to: record.get("toLabels"),
        count: record.get("count").toNumber()
      });
    });

    console.log("\n🎉 Database seeded successfully!");

  } catch (error) {
    console.error("\n❌ Seed failed:");
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    await session.close();
    await driver.close();
  }
}

seedDatabase();