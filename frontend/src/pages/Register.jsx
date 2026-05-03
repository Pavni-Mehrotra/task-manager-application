import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import FormInput from "../components/FormInput";

export default function Register() {
  // useAuth(true); // redirect if already logged in

  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "member",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState("");

  // 🔍 Validation
  const validate = () => {
    let newErrors = {};

    if (!form.name) newErrors.name = "Name is required";

    if (!form.email.includes("@"))
      newErrors.email = "Invalid email format";

    if (form.password.length < 6)
      newErrors.password = "Password must be at least 6 characters";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");

    if (!validate()) return;

    try {
      setLoading(true);

      await api.post("/auth/register", form);

      // ✅ Redirect to login with message
      navigate("/login", {
        state: { message: "Registration successful! Please login." },
      });

    } catch (err) {
      if (err.response?.data?.message === "User already exists") {
        setServerError("User already registered. Please login.");
      } else {
        setServerError("Something went wrong. Try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-lg">

        {/* Heading */}
        <h1 className="text-2xl font-bold text-center mb-2">
          Create Your Account
        </h1>
        <p className="text-gray-500 text-center mb-6">
          Start managing your tasks efficiently
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">

          <FormInput
            placeholder="Name"
            value={form.name}
            onChange={(e) =>
              setForm({ ...form, name: e.target.value })
            }
            error={errors.name}
          />

          <FormInput
            placeholder="Email"
            value={form.email}
            onChange={(e) =>
              setForm({ ...form, email: e.target.value })
            }
            error={errors.email}
          />

          {/* Password with toggle */}
          <div className="relative">
            <FormInput
              type="password"
              placeholder="Password"
              value={form.password}
              onChange={(e) =>
                setForm({ ...form, password: e.target.value })
              }
              error={errors.password}
            />
          </div>

          {/* Role */}
          <select
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
            onChange={(e) =>
              setForm({ ...form, role: e.target.value })
            }
          >
            <option value="member">Member</option>
            <option value="admin">Admin</option>
          </select>

          {/* Server Error */}
          {serverError && (
            <p className="text-red-500 text-sm text-center">
              {serverError}
            </p>
          )}

          {/* Button */}
          <button
            disabled={loading}
            className="w-full bg-green-500 text-white py-3 rounded-lg 
            hover:bg-green-600 transition disabled:opacity-50"
          >
            {loading ? "Registering..." : "Register"}
          </button>
        </form>

        {/* Link */}
        <p className="text-center text-sm mt-4 text-gray-600">
          Already have an account?{" "}
          <Link to="/login" className="text-green-500 hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}