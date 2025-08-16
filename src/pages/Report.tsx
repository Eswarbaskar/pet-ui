import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function ReportPage() {
  const { token } = useAuth();
   const nav = useNavigate();
  const [pets, setPets] = useState<any[]>([]);
  const [form, setForm] = useState({
    petId: "",
    type: "",
    description: "",
    lat: "",
    lng: "",
    photo: null as File | null,
  });

  // Fetch pets for dropdown
  useEffect(() => {
    fetch("http://localhost:5000/api/pets", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setPets(data));
  }, [token]);

  // Auto-fill location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setForm((prev) => ({
          ...prev,
          lat: pos.coords.latitude.toString(),
          lng: pos.coords.longitude.toString(),
        }));
      });
    }
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    if (e.target.name === "photo") {
      const target = e.target as HTMLInputElement;
      if (target.files && target.files.length > 0) {
        setForm({ ...form, photo: target.files[0] });
      }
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

    const res = await fetch("http://localhost:5000/api/reports", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });

    const data = await res.json();
    if (res.ok) {
      alert("Report submitted successfully!");
      setForm({
        petId: "",
        type: "missing",
        description: "",
        lat: "",
        lng: "",
        photo: null,
      });
      nav("/")
    } else {
      alert(data.error || "Something went wrong");
    }
  };

  return (
    <div className="max-w-lg mx-auto p-6 bg-white shadow-lg rounded-xl mt-10">
      <h2 className="text-2xl font-bold mb-4">Report Missing/Sighting</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <select
          name="type"
          value={form.type}
          onChange={handleChange}
          className="w-full border rounded p-2"
        >
            <option value="">Select</option>
          <option value="missing">Missing</option>
          <option value="sighting">Sighting</option>
        </select>

        <select
          name="petId"
          value={form.petId}
          onChange={handleChange}
          className="w-full border rounded p-2"
        >
          <option value="">Select Pet</option>
          {pets.map((pet) => (
            <option key={pet._id} value={pet._id}>
              {pet.name}
            </option>
          ))}
        </select>

        <textarea
          name="description"
          placeholder="Description"
          value={form.description}
          className="w-full border rounded p-2"
          onChange={handleChange}
        />

        <input
          name="lat"
          placeholder="Latitude"
          value={form.lat}
          className="w-full border rounded p-2"
          onChange={handleChange}
          required
        />
        <input
          name="lng"
          placeholder="Longitude"
          value={form.lng}
          className="w-full border rounded p-2"
          onChange={handleChange}
          required
        />

        <input
          name="photo"
          type="file"
          accept="image/*"
          className="w-full border rounded p-2"
          onChange={handleChange}
        />

        <button
          type="submit"
          className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700"
        >
          Submit Report
        </button>
      </form>
    </div>
  );
}
