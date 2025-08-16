import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
export default function AddPetPage() {
  const { token } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({
    name: "",
    breed: "",
    age: "",
    distinguishingFeatures: "",
    photo: null as File | null,
    latitude: "",
    longitude: "",
  });

  // Get user location on mount
  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((prev) => ({
          ...prev,
          latitude: String(pos.coords.latitude),
          longitude: String(pos.coords.longitude),
        }));
      },
      (err) => {
        console.error("Location error:", err);
      }
    );
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.name === "photo" && e.target.files) {
      setForm({ ...form, photo: e.target.files[0] });
    } else {
      setForm({ ...form, [e.target.name]: e.target.value });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        if (key === "photo" && value instanceof File) {
          formData.append(key, value);
        } else {
          formData.append(key, String(value));
        }
      }
    });

    try {
      const res = await fetch("http://localhost:5000/api/pets", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      const data = await res.json();
      if (res.ok) {
        alert("Pet added successfully!");
        setForm({
          name: "",
          breed: "",
          age: "",
          distinguishingFeatures: "",
          photo: null,
          latitude: "",
          longitude: "",
        });
        nav("/")
      } else {
        alert(data.error || "Something went wrong");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to connect to server");
    }
  };

  return (
    <div className="max-w-lg mx-auto p-6 bg-white shadow-lg rounded-xl mt-10">
      <h2 className="text-2xl font-bold mb-4">Add Pet</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          name="name"
          placeholder="Pet Name"
          value={form.name}
          className="w-full border rounded p-2"
          onChange={handleChange}
          required
        />
        <input
          name="breed"
          placeholder="Breed"
          value={form.breed}
          className="w-full border rounded p-2"
          onChange={handleChange}
        />
        <input
          name="age"
          placeholder="Age"
          type="number"
          value={form.age}
          className="w-full border rounded p-2"
          onChange={handleChange}
        />
        <input
          name="distinguishingFeatures"
          placeholder="Distinguishing Features"
          value={form.distinguishingFeatures}
          className="w-full border rounded p-2"
          onChange={handleChange}
        />
        <input
          name="photo"
          type="file"
          accept="image/*"
          className="w-full border rounded p-2"
          onChange={handleChange}
        />

        {/* Hidden location fields */}
        <input type="hidden" name="latitude" value={form.latitude} />
        <input type="hidden" name="longitude" value={form.longitude} />

        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
        >
          Add Pet
        </button>
      </form>
    </div>
  );
}
