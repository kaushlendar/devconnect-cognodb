import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";
import Graph from "./components/Graph";

const API_URL = "http://localhost:5000/api";

function App() {
  const [developers, setDevelopers] = useState([]);
  const [companies, setCompanies] = useState([]);

  const [selectedDeveloper, setSelectedDeveloper] = useState(null);
  const [developerDetails, setDeveloperDetails] = useState(null);
  const [developerProjects, setDeveloperProjects] = useState([]);
  const [companyMatches, setCompanyMatches] = useState([]);

  const [loading, setLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(false);
  const [error, setError] = useState("");

  // ============================================
  // LOAD DEVELOPERS + COMPANIES
  // ============================================
  useEffect(() => {
    fetchMainData();
  }, []);

  const fetchMainData = async () => {
    try {
      setLoading(true);
      setError("");

      const [developersResponse, companiesResponse] =
        await Promise.all([
          axios.get(`${API_URL}/developers`),
          axios.get(`${API_URL}/companies`),
        ]);

      setDevelopers(
        developersResponse.data?.developers || []
      );

      setCompanies(
        companiesResponse.data?.companies || []
      );
    } catch (err) {
      console.error("API Error:", err);

      setError(
        "Unable to connect to backend. Make sure the server is running on port 5000."
      );
    } finally {
      setLoading(false);
    }
  };

  // ============================================
  // VIEW DEVELOPER PROFILE
  // ============================================
  const viewDeveloper = async (developerId) => {
    try {
      setProfileLoading(true);
      setError("");

      const [
        detailsResponse,
        projectsResponse,
        matchesResponse,
      ] = await Promise.all([
        axios.get(
          `${API_URL}/developers/${developerId}`
        ),

        axios.get(
          `${API_URL}/developers/${developerId}/projects`
        ),

        axios.get(
          `${API_URL}/developers/${developerId}/matches`
        ),
      ]);

      setDeveloperDetails(
        detailsResponse.data?.developer || null
      );

      setDeveloperProjects(
        projectsResponse.data?.projects || []
      );

      setCompanyMatches(
        matchesResponse.data?.matches || []
      );

      setSelectedDeveloper(developerId);

      // Scroll to profile
      setTimeout(() => {
        document
          .getElementById("developer-profile")
          ?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
      }, 100);
    } catch (err) {
      console.error(
        "Developer profile error:",
        err
      );

      setError(
        "Unable to load developer profile."
      );
    } finally {
      setProfileLoading(false);
    }
  };

  // ============================================
  // CLOSE PROFILE
  // ============================================
  const closeProfile = () => {
    setSelectedDeveloper(null);
    setDeveloperDetails(null);
    setDeveloperProjects([]);
    setCompanyMatches([]);
  };

  // ============================================
  // LOADING SCREEN
  // ============================================
  if (loading) {
    return (
      <div className="app">
        <header className="hero">
          <h1>DevConnect</h1>
          <p>
            Developer & Company Graph Platform
          </p>
        </header>

        <div className="loading">
          Loading DevConnect...
        </div>
      </div>
    );
  }

  // ============================================
  // MAIN UI
  // ============================================
  return (
    <div className="app">

      {/* ========================================
          HEADER
      ======================================== */}
      <header className="hero">
        <h1>DevConnect</h1>

        <p>
          Developer & Company Graph Platform
        </p>
      </header>

      {/* ========================================
          ERROR
      ======================================== */}
      {error && (
        <div className="error">
          <strong>Error:</strong> {error}
        </div>
      )}

      {/* ========================================
          DEVELOPERS
      ======================================== */}
      <section className="section">

        <div className="section-header">
          <h2>Developers</h2>

          <span className="count">
            {developers.length} Developers
          </span>
        </div>

        {developers.length === 0 ? (
          <div className="empty">
            No developers found.
          </div>
        ) : (
          <div className="card-grid">

            {developers.map((developer) => (
              <div
                className="developer-card"
                key={developer.id}
              >

                <div className="avatar">
                  {developer.name
                    ?.charAt(0)
                    .toUpperCase()}
                </div>

                <h3>
                  {developer.name}
                </h3>

                <p className="developer-id">
                  ID: {developer.id}
                </p>

                <button
                  className="primary-btn"
                  onClick={() =>
                    viewDeveloper(
                      developer.id
                    )
                  }
                >
                  View Profile
                </button>

              </div>
            ))}

          </div>
        )}

      </section>

      {/* ========================================
          COMPANIES
      ======================================== */}
      <section className="section">

        <div className="section-header">
          <h2>Companies</h2>

          <span className="count">
            {companies.length} Companies
          </span>
        </div>

        {companies.length === 0 ? (
          <div className="empty">
            No companies found.
          </div>
        ) : (
          <div className="card-grid">

            {companies.map((company) => (
              <div
                className="company-card"
                key={company.id}
              >

                <div className="company-icon">
                  🏢
                </div>

                <h3>
                  {company.name}
                </h3>

                <p className="developer-id">
                  ID: {company.id}
                </p>

                <h4>
                  Required Skills
                </h4>

                <div className="skills">

                  {(company.requiredSkills || []).map(
                    (skill) => (
                      <span
                        className="skill-tag"
                        key={skill}
                      >
                        {skill}
                      </span>
                    )
                  )}

                </div>

              </div>
            ))}

          </div>
        )}

      </section>

      {/* ========================================
          GRAPH
      ======================================== */}
      <section className="section">

        <div className="section-header">
          <h2>Graph Visualization</h2>

          <span className="count">
            CognoDB Graph
          </span>
        </div>

        <Graph />

      </section>

      {/* ========================================
          DEVELOPER PROFILE
      ======================================== */}
      {selectedDeveloper && (
        <section
          className="profile-section"
          id="developer-profile"
        >

          {/* PROFILE HEADER */}
          <div className="profile-header">

            <div>
              <p className="profile-label">
                Developer Profile
              </p>

              {developerDetails && (
                <>
                  <h2>
                    {developerDetails.name}
                  </h2>

                  <p>
                    ID: {developerDetails.id}
                  </p>
                </>
              )}
            </div>

            <button
              className="close-btn"
              onClick={closeProfile}
            >
              Close Profile
            </button>

          </div>

          {/* PROFILE LOADING */}
          {profileLoading ? (
            <div className="loading">
              Loading developer profile...
            </div>
          ) : developerDetails ? (
            <>

              {/* ==================================
                  SKILLS
              ================================== */}
              <div className="profile-block">

                <h3>Skills</h3>

                <div className="skills">

                  {(developerDetails.skills || [])
                    .length === 0 ? (
                    <p>No skills found.</p>
                  ) : (
                    developerDetails.skills.map(
                      (skill) => (
                        <span
                          className="skill-tag large"
                          key={skill}
                        >
                          {skill}
                        </span>
                      )
                    )
                  )}

                </div>

              </div>

              {/* ==================================
                  PROJECTS
              ================================== */}
              <div className="profile-block">

                <h3>Projects</h3>

                {developerProjects.length === 0 ? (
                  <p>
                    No projects found.
                  </p>
                ) : (
                  <div className="project-list">

                    {developerProjects.map(
                      (project, index) => (
                        <div
                          className="project-card"
                          key={`${project.project}-${index}`}
                        >

                          <h4>
                            {project.project}
                          </h4>

                          <p>
                            <strong>
                              Technologies:
                            </strong>{" "}
                            {(project.technologies || [])
                              .join(", ")}
                          </p>

                        </div>
                      )
                    )}

                  </div>
                )}

              </div>

              {/* ==================================
                  TECHNOLOGIES
              ================================== */}
              <div className="profile-block">

                <h3>Technologies</h3>

                <div className="skills">

                  {(
                    developerDetails.technologies || []
                  ).length === 0 ? (
                    <p>
                      No technologies found.
                    </p>
                  ) : (
                    developerDetails.technologies.map(
                      (technology) => (
                        <span
                          className="technology-tag"
                          key={technology}
                        >
                          {technology}
                        </span>
                      )
                    )
                  )}

                </div>

              </div>

              {/* ==================================
                  MATCHING COMPANIES
              ================================== */}
              <div className="profile-block">

                <h3>
                  Matching Companies
                </h3>

                {companyMatches.length === 0 ? (
                  <div className="empty">
                    No matching companies found.
                  </div>
                ) : (
                  <div className="match-list">

                    {companyMatches.map(
                      (match) => (
                        <div
                          className="match-card"
                          key={match.companyId}
                        >

                          <div className="match-top">

                            <div>

                              <h4>
                                {match.company}
                              </h4>

                              <p>
                                Matching Skills:
                              </p>

                              <div className="skills">

                                {(
                                  match.matchingSkills || []
                                ).map(
                                  (skill) => (
                                    <span
                                      className="match-skill"
                                      key={skill}
                                    >
                                      {skill}
                                    </span>
                                  )
                                )}

                              </div>

                            </div>

                            <div className="match-score">

                              <strong>
                                {match.skillMatchCount}
                              </strong>

                              <span>
                                Skills Matched
                              </span>

                            </div>

                          </div>

                        </div>
                      )
                    )}

                  </div>
                )}

              </div>

            </>
          ) : (
            <div className="empty">
              Developer details not available.
            </div>
          )}

        </section>
      )}

      {/* ========================================
          FOOTER
      ======================================== */}
      <footer>
        <p>
          DevConnect — Powered by CognoDB
        </p>
      </footer>

    </div>
  );
}

export default App;