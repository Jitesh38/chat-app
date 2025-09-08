import React, { useContext, useState } from "react";
import assets from "../assets/assets";
import { AuthContext } from "../../context/AuthContext";
import { useNavigate } from "react-router";

function LoginPage() {
  const navigate = useNavigate();
  const [currState, setCurrState] = useState("Sign up");
  const [formData, setFormData] = useState({
    fullname: "",
    email: "",
    password: "",
    bio: "",
  });
  const [isDataSubmitted, setIsDataSubmitted] = useState(false);

  const { login } = useContext(AuthContext);

  const handleInput = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const submitHandler = (e) => {
    e.preventDefault();
    
    // For sign up: first collect basic info, then bio, then call login
    if (currState === "Sign up" && !isDataSubmitted) {
      setIsDataSubmitted(true);
      return; // Don't call login yet, wait for bio
    }
    
    // For sign up with bio submitted OR for login
    if (currState === "Sign up" && isDataSubmitted) {
      // Bio is required for sign up
      if (!formData.bio.trim()) {
        return; // Don't proceed if bio is empty
      }
    }
    
    // Call login function
    login(currState === "Sign up" ? 'signup' : 'signin', formData);
  };

  return (
    <div className="min-h-screen bg-cover bg-center flex items-center justify-center gap-8 sm:justify-evenly max-sm:flex-col backdrop-blur-2xl">
      {/* --------lef--------- */}
      <img src={assets.logo_big} alt="" className="w-[min(30vw,250px)]" />

      {/* ---------right-------- */}
      <form
        onSubmit={submitHandler}
        className="border-2 bg-white/8 text-white border-gray-500 p-6 flex flex-col gap-6 rounded-lg shadow-lg"
      >
        <h2 className="font-medium text-2xl flex justify-between items-center">
          {currState}
          {isDataSubmitted && (
            <img
              onClick={() => setIsDataSubmitted(false)}
              src={assets.arrow_icon}
              alt=""
              className="w-5 cursor-pointer"
            />
          )}
        </h2>
        {currState === "Sign up" && !isDataSubmitted && (
          <input
            type="text"
            name="fullname"
            value={formData.fullname}
            onChange={handleInput}
            placeholder="Enter Fullname "
            className="p-2 border border-gray-500 rounded-md focus:outline-none"
            required
          />
        )}
        {!isDataSubmitted && (
          <>
            <input
              type="email"
              name="email"
              onChange={handleInput}
              value={formData.email}
              placeholder="Email Address"
              required
              className="p-2 border border-gray-500 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <input
              onChange={handleInput}
              value={formData.password}
              type="password"
              name="password"
              placeholder="Enter Password"
              required
              className="p-2 border border-gray-500 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </>
        )}
        {currState === "Sign up" && isDataSubmitted && (
          <textarea
            onChange={handleInput}
            value={formData.bio}
            name="bio"
            rows={4}
            className="p-2 border border-gray-500 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="Provide a short bio"
            required
          ></textarea>
        )}

        <button
          type="submit"
          className="py-3 bg-gradient-to-r from-purple-400 to-violet-600 text-white rounded-md cursort-pointer "
        >
          {currState === "Sign up" ? "Create Account" : "Login Now"}
        </button>

        <div className="flex flex-col gap-2">
          {currState === "Sign up" ? (
            <p className="text-sm text-gray-500">
              {" "}
              Already have an accout?
              <span
                className="font-medium text-violet-500 cursor-pointer"
                onClick={() => {
                  setCurrState("Login");
                }}
              >
                Login here{" "}
              </span>
            </p>
          ) : (
            <p className="text-sm text-gray-500">
              Create an account{" "}
              <span
                className="font-medium text-violet-500 cursor-pointer"
                onClick={() => {
                  setCurrState("Sign up");
                }}
              >
                Click here
              </span>
            </p>
          )}
        </div>
      </form>
    </div>
  );
}

export default LoginPage;
