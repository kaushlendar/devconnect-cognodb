import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const API_URL = "http://localhost:5000/api";

function Developers() {
  const [developers, setDevelopers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDevelopers();
  }, []);

  const fetchDevelopers = async () => {
    try {
      const response = await axios.get(`${API_URL}/developers`);

      setDevelopers(response.data.developers);
    } catch (error) {
      console.error(error);
      setError("Failed to load developers");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <h2>Loading developers...</h2>;
  }

  if (error) {
    return <h2>{error}</h2>;
  }

  return (
    <div>
      <h1>Developers</h1>

      {developers.length === 0 ? (
        <p>No developers found.</p>
      ) : (
        developers.map((developer) => (
          <div key={developer.id}>
            <h2>{developer.name}</h2>

            <p>ID: {developer.id}</p>

            <Link to={`/developers/${developer.id}`}>
              View Profile
            </Link>
          </div>
        ))
      )}
    </div>
  );
}

export default Developers;