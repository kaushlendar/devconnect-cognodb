const neo4j = require("neo4j-driver");

const uri = process.env.COGNODB_URI;
const username = process.env.COGNODB_USERNAME;
const password = process.env.COGNODB_PASSWORD;

if (!uri) {
  throw new Error("COGNODB_URI is missing in .env");
}

if (!username) {
  throw new Error("COGNODB_USERNAME is missing in .env");
}

if (!password) {
  throw new Error("COGNODB_PASSWORD is missing in .env");
}

console.log("🔗 CognoDB URI:", uri);
console.log("👤 CognoDB Username:", username);

const driver = neo4j.driver(
  uri,
  neo4j.auth.basic(username, password)
);

module.exports = driver;