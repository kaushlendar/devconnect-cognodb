import { useEffect, useState } from "react";
import axios from "axios";
import ForceGraph2D from "react-force-graph-2d";

const API_URL = "http://localhost:5000/api";

function Graph() {
  const [graphData, setGraphData] = useState({
    nodes: [],
    links: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadGraph = async () => {
      try {
        setLoading(true);
        setError("");

        // Get developers and companies
        const [developersRes, companiesRes] = await Promise.all([
          axios.get(`${API_URL}/developers`),
          axios.get(`${API_URL}/companies`),
        ]);

        const developers = developersRes.data?.developers || [];
        const companies = companiesRes.data?.companies || [];

        const nodes = [];
        const links = [];

        // =========================================
        // 1. DEVELOPER NODES
        // =========================================
        developers.forEach((developer) => {
          nodes.push({
            id: String(developer.id),
            name: developer.name || "Developer",
            type: "Developer",
          });
        });

        // =========================================
        // 2. COMPANY NODES
        // =========================================
        companies.forEach((company) => {
          nodes.push({
            id: String(company.id),
            name: company.name || "Company",
            type: "Company",
          });
        });

        // =========================================
        // 3. SKILL NODES
        // =========================================
        const skillIds = new Set();

        companies.forEach((company) => {
          const skills = Array.isArray(company.requiredSkills)
            ? company.requiredSkills
            : [];

          skills.forEach((skill) => {
            if (!skill) return;

            const skillName = String(skill);
            const skillId = `skill-${skillName}`;

            if (!skillIds.has(skillId)) {
              skillIds.add(skillId);

              nodes.push({
                id: skillId,
                name: skillName,
                type: "Skill",
              });
            }
          });
        });

        // =========================================
        // 4. COMPANY -> SKILL LINKS
        // =========================================
        companies.forEach((company) => {
          const skills = Array.isArray(company.requiredSkills)
            ? company.requiredSkills
            : [];

          skills.forEach((skill) => {
            if (!skill) return;

            links.push({
              source: String(company.id),
              target: `skill-${String(skill)}`,
              label: "REQUIRES",
              type: "REQUIRES",
            });
          });
        });

        // =========================================
        // 5. DEVELOPER -> COMPANY MATCH LINKS
        // =========================================
        for (const developer of developers) {
          try {
            const response = await axios.get(
              `${API_URL}/developers/${developer.id}/matches`
            );

            const matches = response.data?.matches || [];

            matches.forEach((match) => {
              if (!match.companyId) return;

              links.push({
                source: String(developer.id),
                target: String(match.companyId),
                label: `${match.skillMatchCount || 0} skills`,
                type: "MATCH",
                skillMatchCount: Number(match.skillMatchCount || 0),
              });
            });
          } catch (matchError) {
            console.error(
              `Failed to load matches for ${developer.name}:`,
              matchError.message
            );
          }
        }

        if (isMounted) {
          setGraphData({
            nodes,
            links,
          });
        }
      } catch (err) {
        console.error("Graph API Error:", err);

        if (isMounted) {
          setError(
            "Unable to load graph data. Make sure backend is running on port 5000."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadGraph();

    return () => {
      isMounted = false;
    };
  }, []);

  // =========================================
  // LOADING
  // =========================================
  if (loading) {
    return (
      <div style={styles.message}>
        <h3>Loading graph...</h3>
        <p>Connecting to DevConnect API</p>
      </div>
    );
  }

  // =========================================
  // ERROR
  // =========================================
  if (error) {
    return (
      <div style={styles.error}>
        <h3>Graph Error</h3>
        <p>{error}</p>

        <button
          style={styles.retryButton}
          onClick={() => window.location.reload()}
        >
          Retry
        </button>
      </div>
    );
  }

  // =========================================
  // GRAPH
  // =========================================
  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>DevConnect Graph</h2>

          <p style={styles.description}>
            Developer → Company → Skill relationships
          </p>
        </div>

        <div style={styles.stats}>
          <span>
            Nodes: <strong>{graphData.nodes.length}</strong>
          </span>

          <span>
            Links: <strong>{graphData.links.length}</strong>
          </span>
        </div>
      </div>

      <div style={styles.graph}>
        {graphData.nodes.length === 0 ? (
          <div style={styles.empty}>
            <h3>No graph data found</h3>
            <p>
              Please run the database seed command first.
            </p>
          </div>
        ) : (
          <ForceGraph2D
            graphData={graphData}
            width={900}
            height={600}
            backgroundColor="#f8fafc"
            nodeLabel={(node) =>
              `${node.type}: ${node.name}`
            }
            nodeColor={(node) => {
              if (node.type === "Developer") {
                return "#2563eb";
              }

              if (node.type === "Company") {
                return "#16a34a";
              }

              if (node.type === "Skill") {
                return "#f59e0b";
              }

              return "#64748b";
            }}
            nodeVal={(node) => {
              if (node.type === "Developer") {
                return 8;
              }

              if (node.type === "Company") {
                return 10;
              }

              return 6;
            }}
            linkLabel={(link) => link.label || ""}
            linkColor={(link) => {
              if (link.type === "MATCH") {
                return "#2563eb";
              }

              return "#94a3b8";
            }}
            linkWidth={(link) => {
              if (link.type === "MATCH") {
                return Math.max(
                  1,
                  Number(link.skillMatchCount || 1)
                );
              }

              return 1;
            }}
            linkDirectionalArrowLength={5}
            linkDirectionalArrowRelPos={1}
            linkCurvature={0.15}
            cooldownTicks={100}
            d3VelocityDecay={0.3}
            enableNodeDrag={true}
            enableZoomInteraction={true}
            enablePanInteraction={true}
            onNodeClick={(node) => {
              console.log("Selected node:", node);
            }}
          />
        )}
      </div>

      {/* =========================================
          LEGEND
      ========================================= */}
      <div style={styles.legend}>
        <div style={styles.legendItem}>
          <span
            style={{
              ...styles.dot,
              background: "#2563eb",
            }}
          />
          Developer
        </div>

        <div style={styles.legendItem}>
          <span
            style={{
              ...styles.dot,
              background: "#16a34a",
            }}
          />
          Company
        </div>

        <div style={styles.legendItem}>
          <span
            style={{
              ...styles.dot,
              background: "#f59e0b",
            }}
          />
          Skill
        </div>

        <div style={styles.legendItem}>
          <span
            style={{
              ...styles.line,
              background: "#2563eb",
            }}
          />
          Skill Match
        </div>

        <div style={styles.legendItem}>
          <span
            style={{
              ...styles.line,
              background: "#94a3b8",
            }}
          />
          Requires
        </div>
      </div>
    </div>
  );
}

// =========================================
// STYLES
// =========================================

const styles = {
  container: {
    marginTop: "40px",
    padding: "24px",
    background: "#ffffff",
    borderRadius: "16px",
    boxShadow: "0 4px 20px rgba(0, 0, 0, 0.08)",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
    marginBottom: "20px",
    flexWrap: "wrap",
  },

  title: {
    margin: 0,
    fontSize: "28px",
    color: "#111827",
  },

  description: {
    marginTop: "6px",
    marginBottom: 0,
    color: "#6b7280",
  },

  stats: {
    display: "flex",
    gap: "15px",
    padding: "10px 15px",
    background: "#f8fafc",
    borderRadius: "10px",
    color: "#475569",
    fontSize: "14px",
  },

  graph: {
    width: "100%",
    height: "600px",
    minHeight: "600px",
    border: "1px solid #e5e7eb",
    borderRadius: "12px",
    overflow: "hidden",
    background: "#f8fafc",
  },

  legend: {
    display: "flex",
    flexWrap: "wrap",
    gap: "20px",
    marginTop: "18px",
    padding: "12px 0",
    fontSize: "14px",
    color: "#475569",
  },

  legendItem: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },

  dot: {
    width: "12px",
    height: "12px",
    borderRadius: "50%",
    display: "inline-block",
  },

  line: {
    width: "24px",
    height: "3px",
    display: "inline-block",
    borderRadius: "3px",
  },

  message: {
    padding: "50px 20px",
    textAlign: "center",
    color: "#475569",
    background: "#ffffff",
    borderRadius: "12px",
  },

  error: {
    marginTop: "30px",
    padding: "25px",
    color: "#991b1b",
    background: "#fee2e2",
    border: "1px solid #fecaca",
    borderRadius: "12px",
  },

  retryButton: {
    marginTop: "10px",
    padding: "10px 18px",
    border: "none",
    borderRadius: "8px",
    background: "#dc2626",
    color: "#ffffff",
    cursor: "pointer",
  },

  empty: {
    height: "100%",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    color: "#64748b",
  },
};

export default Graph;