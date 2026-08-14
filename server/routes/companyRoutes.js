const express = require("express");
const driver = require("../config/database");

const router = express.Router();

/*
====================================================
GET ALL COMPANIES
GET /api/companies
====================================================
*/
router.get("/", async (req, res) => {
  const session = driver.session();

  try {
    const result = await session.run(`
      MATCH (c:Company)
      OPTIONAL MATCH (c)-[:REQUIRES]->(s:Skill)

      RETURN
        c.id AS id,
        c.name AS name,
        collect(DISTINCT s.name) AS requiredSkills

      ORDER BY c.name
    `);

    const companies = result.records.map((record) => ({
      id: record.get("id"),
      name: record.get("name"),
      requiredSkills: record.get("requiredSkills").filter(Boolean),
    }));

    res.json({
      success: true,
      count: companies.length,
      companies,
    });
  } catch (error) {
    console.error("❌ Company list error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch companies",
      error: error.message,
    });
  } finally {
    await session.close();
  }
});


/*
====================================================
GET COMPANY DETAILS
GET /api/companies/:id
====================================================
*/
router.get("/:id", async (req, res) => {
  const session = driver.session();
  const companyId = req.params.id;

  try {
    const result = await session.run(
      `
      MATCH (c:Company {id: $companyId})

      OPTIONAL MATCH (c)-[:REQUIRES]->(s:Skill)

      RETURN
        c.id AS id,
        c.name AS name,
        collect(DISTINCT s.name) AS requiredSkills
      `,
      {
        companyId,
      }
    );

    if (result.records.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Company not found",
      });
    }

    const record = result.records[0];

    res.json({
      success: true,
      company: {
        id: record.get("id"),
        name: record.get("name"),
        requiredSkills: record
          .get("requiredSkills")
          .filter(Boolean),
      },
    });
  } catch (error) {
    console.error("❌ Company details error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch company",
      error: error.message,
    });
  } finally {
    await session.close();
  }
});


/*
====================================================
FIND DEVELOPERS FOR A COMPANY
GET /api/companies/:id/developers
====================================================

Company
   ↓ REQUIRES
 Skill
   ↑ KNOWS
Developer
====================================================
*/
router.get("/:id/developers", async (req, res) => {
  const session = driver.session();
  const companyId = req.params.id;

  try {
    const result = await session.run(
      `
      MATCH (c:Company {id: $companyId})
            -[:REQUIRES]->(s:Skill)
            <-[:KNOWS]-(d:Developer)

      RETURN
        c.name AS company,
        d.id AS developerId,
        d.name AS developer,
        collect(DISTINCT s.name) AS matchingSkills,
        count(DISTINCT s) AS skillMatchCount

      ORDER BY skillMatchCount DESC, developer
      `,
      {
        companyId,
      }
    );

    const developers = result.records.map((record) => ({
      company: record.get("company"),
      developerId: record.get("developerId"),
      developer: record.get("developer"),
      matchingSkills: record.get("matchingSkills"),
      skillMatchCount: record
        .get("skillMatchCount")
        .toNumber(),
    }));

    res.json({
      success: true,
      count: developers.length,
      developers,
    });
  } catch (error) {
    console.error("❌ Developer matching error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to find matching developers",
      error: error.message,
    });
  } finally {
    await session.close();
  }
});


module.exports = router;