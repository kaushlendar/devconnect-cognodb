const express = require("express");
const driver = require("../config/database");

const router = express.Router();

/*
====================================================
GET ALL DEVELOPERS
GET /api/developers
====================================================
*/
router.get("/", async (req, res) => {
  const session = driver.session();

  try {
    const result = await session.run(`
      MATCH (d:Developer)
      RETURN
        d.id AS id,
        d.name AS name
      ORDER BY d.name
    `);

    const developers = result.records.map((record) => ({
      id: record.get("id"),
      name: record.get("name"),
    }));

    res.json({
      success: true,
      count: developers.length,
      developers,
    });
  } catch (error) {
    console.error("❌ Developer list error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch developers",
      error: error.message,
    });
  } finally {
    await session.close();
  }
});


/*
====================================================
GET DEVELOPER DETAILS
GET /api/developers/:id
====================================================
*/
router.get("/:id", async (req, res) => {
  const session = driver.session();
  const developerId = req.params.id;

  try {
    const result = await session.run(
      `
      MATCH (d:Developer {id: $developerId})

      OPTIONAL MATCH (d)-[:KNOWS]->(s:Skill)

      OPTIONAL MATCH (d)-[:BUILT]->(p:Project)

      OPTIONAL MATCH (p)-[:USES]->(t:Technology)

      RETURN
        d.id AS id,
        d.name AS name,
        collect(DISTINCT s.name) AS skills,
        collect(DISTINCT p.name) AS projects,
        collect(DISTINCT t.name) AS technologies
      `,
      {
        developerId,
      }
    );

    if (result.records.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Developer not found",
      });
    }

    const record = result.records[0];

    res.json({
      success: true,
      developer: {
        id: record.get("id"),
        name: record.get("name"),
        skills: record.get("skills").filter(Boolean),
        projects: record.get("projects").filter(Boolean),
        technologies: record.get("technologies").filter(Boolean),
      },
    });
  } catch (error) {
    console.error("❌ Developer details error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch developer details",
      error: error.message,
    });
  } finally {
    await session.close();
  }
});


/*
====================================================
FIND MATCHING COMPANIES
GET /api/developers/:id/matches
====================================================

Developer
   |
 KNOWS
   ↓
 Skill
   ↑
REQUIRES
   |
 Company
====================================================
*/
router.get("/:id/matches", async (req, res) => {
  const session = driver.session();
  const developerId = req.params.id;

  try {
    const result = await session.run(
      `
      MATCH (d:Developer {id: $developerId})
            -[:KNOWS]->(s:Skill)
            <-[:REQUIRES]-(c:Company)

      RETURN
        d.name AS developer,
        c.id AS companyId,
        c.name AS company,
        collect(DISTINCT s.name) AS matchingSkills,
        count(DISTINCT s) AS skillMatchCount

      ORDER BY skillMatchCount DESC
      `,
      {
        developerId,
      }
    );

    const matches = result.records.map((record) => ({
      developer: record.get("developer"),
      companyId: record.get("companyId"),
      company: record.get("company"),
      matchingSkills: record.get("matchingSkills"),
      skillMatchCount: record
        .get("skillMatchCount")
        .toNumber(),
    }));

    res.json({
      success: true,
      count: matches.length,
      matches,
    });
  } catch (error) {
    console.error("❌ Company matching error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to find matching companies",
      error: error.message,
    });
  } finally {
    await session.close();
  }
});


/*
====================================================
MULTI-HOP GRAPH QUERY
GET /api/developers/:id/projects
====================================================

Developer
   ↓ BUILT
Project
   ↓ USES
Technology

This is a 2-hop graph traversal.
====================================================
*/
router.get("/:id/projects", async (req, res) => {
  const session = driver.session();
  const developerId = req.params.id;

  try {
    const result = await session.run(
      `
      MATCH (d:Developer {id: $developerId})
            -[:BUILT]->(p:Project)
            -[:USES]->(t:Technology)

      RETURN
        d.name AS developer,
        p.name AS project,
        collect(DISTINCT t.name) AS technologies

      ORDER BY p.name
      `,
      {
        developerId,
      }
    );

    const projects = result.records.map((record) => ({
      developer: record.get("developer"),
      project: record.get("project"),
      technologies: record.get("technologies"),
    }));

    res.json({
      success: true,
      count: projects.length,
      projects,
    });
  } catch (error) {
    console.error("❌ Project graph query error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch developer projects",
      error: error.message,
    });
  } finally {
    await session.close();
  }
});


/*
====================================================
EXPORT ROUTER
====================================================
*/
module.exports = router;