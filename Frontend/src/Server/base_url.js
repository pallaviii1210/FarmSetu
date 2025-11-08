// Use environment variable for API URL, fallback to Render URL for development
const BASE_URL = process.env.REACT_APP_API_URL || "https://e-mandi.onrender.com";
export default BASE_URL;
