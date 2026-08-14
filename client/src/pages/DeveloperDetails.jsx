import { useEffect, useState } from "react";
import axios from "axios";
import { useParams, Link } from "react-router-dom";

const API_URL = "http://localhost:5000/api";

function DeveloperDetails() {
  const { id } = useParams();

  const [developer, setDeveloper] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDeveloper();
  }, [id]);

  const fetchDeveloper = async () => {
    try {
      const response = await axios.get(
        `${API_URL}/developers/${id}`
      );

      setDeveloper(response.data.developer);
    } catch (error) {
      console.error(error);
      setError("Developer not found");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <h2>Loading...</h2>;
  }

  if (error) {
    return <h2>{error}</h2>;
  }

  return (
    <div>
      <Link to="/developers">← Back to Developers</Link>

      <h1>{developer.name}</h1>

      <p>
        <strong>ID:</strong> {developer.id}
      </p>

      <h2>Skills</h2>

      <ul>
        {developer.skills.map((skill) => (
          <li key={skill}>{skill}</li>
        ))}
      </ul>

      <h2>Projects</h2>

      <ul>
        {developer.projects.map((project) => (
          <li key={project}>{project}</li>
        ))}
      </ul>

      <h2>Technologies</h2>

      <ul>
        {developer.technologies.map((technology) => (
          <li key={technology}>{technology}</li>
        ))}
      </ul>

      <br />

      <Link to={`/developers/${developer.id}/matches`}>
        Find Matching Companies
      </Link>
    </div>
  );
}

export default DeveloperDetails;