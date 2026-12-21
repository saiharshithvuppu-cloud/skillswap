
import { useState, useEffect } from "react";
import API from "./api";
import "./App.css";

function App() {
  const [skillForm, setSkillForm] = useState({
    title: "",
    description: "",
    category: "",
    level: "Beginner"
  });

  const [skillMessage, setSkillMessage] = useState("");
  const [isLogin, setIsLogin] = useState(true);

  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("user") || "null")
  );

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [activePage, setActivePage] = useState("dashboard");
  const [skills, setSkills] = useState([]);
  const [search, setSearch] = useState("");
  const [skillsLoading, setSkillsLoading] = useState(false);
  const [skillsError, setSkillsError] = useState("");

  // Add Skill Function
    
const handleAddSkill = async (e) => {
  e.preventDefault();
  setSkillMessage("");

  try {
    const response = await API.post("/skills", skillForm);

    setSkillMessage(
      response.data.message || "Skill added successfully!"
    );

    setSkillForm({
      title: "",
      description: "",
      category: "",
      level: "Beginner"
    });

    await fetchSkills();

  } catch (error) {
    setSkillMessage(
      error.response?.data?.message || "Failed to add skill"
    );
  }
};



  // Fetch Skills from MongoDB
  const fetchSkills = async (searchTerm = "") => {
    setSkillsLoading(true);
    setSkillsError("");

    try {
      const response = await API.get("/skills", {
        params: { search: searchTerm }
      });

      setSkills(response.data);
    } catch (error) {
      setSkillsError(
        error.response?.data?.message || "Unable to load skills."
      );
    } finally {
      setSkillsLoading(false);
    }
  };

  // Load Skills when Explore Page Opens
  useEffect(() => {
    if (user && activePage === "explore") {
      fetchSkills();
    }
  }, [user, activePage]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // Login and Registration
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const endpoint = isLogin
        ? "/auth/login"
        : "/auth/register";

      const response = await API.post(endpoint, form);

      if (isLogin) {
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("user", JSON.stringify(response.data.user));
        setUser(response.data.user);
      } else {
        setMessage("Registration successful! Please log in.");
        setIsLogin(true);

        setForm({
          name: "",
          email: form.email,
          password: ""
        });
      }
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setActivePage("dashboard");
    setMessage("");
  };

  // Explore Skills Page
  if (user && activePage === "explore") {
    return (
      <div className="dashboard">
        <nav className="navbar">
          <h2>SkillSwap</h2>

          <button onClick={() => setActivePage("dashboard")}>
            Back to Dashboard
          </button>
        </nav>

        <div className="welcome">
          <h1>Explore Skills 🎯</h1>
          <p>Discover skills shared by other learners.</p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchSkills(search);
            }}
          >
            <input
              type="text"
              placeholder="Search skills..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <button type="submit">Search</button>
          </form>
        </div>

        {skillsLoading && <p>Loading skills...</p>}
        {skillsError && <p>{skillsError}</p>}

        {!skillsLoading && !skillsError && (
          <div className="dashboard-grid">
            {skills.length === 0 ? (
              <p>No skills available yet.</p>
            ) : (
              skills.map((skill) => (
                <div className="feature-card" key={skill._id}>
                  <h2>{skill.title}</h2>
                  <p>{skill.description}</p>

                  <p>
                    <strong>Category:</strong> {skill.category}
                  </p>

                  <p>
                    <strong>Level:</strong> {skill.level}
                  </p>

                  <p>
                    <strong>Teacher:</strong>{" "}
                    {skill.teacher?.name || "Unknown"}
                  </p>

                  <p>
                    <strong>Email:</strong>{" "}
                    {skill.teacher?.email || "Unavailable"}
                  </p>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    );
  }

  // Step 4: Share Your Skills Page
  if (user && activePage === "teach") {
    return (
      <div className="dashboard">
        <nav className="navbar">
          <h2>SkillSwap</h2>

          <button onClick={() => setActivePage("dashboard")}>
            Back to Dashboard
          </button>
        </nav>

        <div className="welcome">
          <h1>Share Your Skills 📚</h1>
          <p>Add a skill that you can teach others.</p>
        </div>

        <div className="auth-card">
          <form onSubmit={handleAddSkill}>
            <input
              type="text"
              placeholder="Skill Title"
              value={skillForm.title}
              onChange={(e) =>
                setSkillForm({
                  ...skillForm,
                  title: e.target.value
                })
              }
              required
            />

            <textarea
              placeholder="Describe your skill"
              value={skillForm.description}
              onChange={(e) =>
                setSkillForm({
                  ...skillForm,
                  description: e.target.value
                })
              }
              required
            />

            <input
              type="text"
              placeholder="Category (e.g. Programming)"
              value={skillForm.category}
              onChange={(e) =>
                setSkillForm({
                  ...skillForm,
                  category: e.target.value
                })
              }
              required
            />

            <select
              value={skillForm.level}
              onChange={(e) =>
                setSkillForm({
                  ...skillForm,
                  level: e.target.value
                })
              }
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>

            <button type="submit">Add Skill</button>
          </form>

          {skillMessage && (
            <p className="message">{skillMessage}</p>
          )}
        </div>
      </div>
    );
  }

  // Main Dashboard
  if (user) {
    return (
      <div className="dashboard">
        <nav className="navbar">
          <h2>SkillSwap</h2>
          <button onClick={logout}>Logout</button>
        </nav>

        <div className="welcome">
          <h1>Welcome, {user.name}! 👋</h1>
          <p>Share your knowledge. Learn something new.</p>
        </div>

        <div className="dashboard-grid">
          <div
            className="feature-card"
            onClick={() => setActivePage("explore")}
            style={{ cursor: "pointer" }}
          >
            <h2>🎯 Explore Skills</h2>
            <p>Discover skills shared by other learners.</p>
          </div>

          <div
            className="feature-card"
            onClick={() => {
              setSkillMessage("");
              setActivePage("teach");
            }}
            style={{ cursor: "pointer" }}
          >
            <h2>📚 Skills to Teach</h2>
            <p>Share your knowledge with others.</p>
          </div>

          <div className="feature-card">
            <h2>🚀 Skills to Learn</h2>
            <p>Find new skills and improve yourself.</p>
          </div>

          <div className="feature-card">
            <h2>👤 My Profile</h2>
            <p>{user.email}</p>
          </div>
        </div>
      </div>
    );
  }

  // Login and Registration Page
  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1 className="logo">SkillSwap</h1>
        <p className="tagline">Exchange Skills. Grow Together.</p>

        <h2>{isLogin ? "Welcome Back!" : "Create Account"}</h2>

        <p className="subtitle">
          {isLogin
            ? "Login to continue your learning journey."
            : "Join our community and start exchanging skills."}
        </p>

        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <input
              type="text"
              name="name"
              placeholder="Full Name"
              value={form.name}
              onChange={handleChange}
              required
            />
          )}

          <input
            type="email"
            name="email"
            placeholder="Email Address"
            value={form.email}
            onChange={handleChange}
            required
          />

          <input
            type="password"
            name="password"
            placeholder="Password (minimum 8 characters)"
            value={form.password}
            onChange={handleChange}
            minLength={8}
            required
          />

          <button type="submit" disabled={loading}>
            {loading
              ? "Please wait..."
              : isLogin
                ? "Login"
                : "Register"}
          </button>
        </form>

        {message && <p className="message">{message}</p>}

        <p className="switch">
          {isLogin
            ? "Don't have an account?"
            : "Already have an account?"}

          <span
            onClick={() => {
              setIsLogin(!isLogin);
              setMessage("");
            }}
          >
            {isLogin ? " Register" : " Login"}
          </span>
        </p>
      </div>
    </div>
  );
}

export default App;
