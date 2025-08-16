import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useState } from "react";
import axios from "axios";

const API = "http://localhost:5000/api";

const PetMap = () => {
  const [pets, setPets] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const token = localStorage.getItem("token");

  // Custom icons
  const petIcon = L.icon({
    iconUrl: "https://cdn-icons-png.flaticon.com/512/616/616408.png",
    iconSize: [30, 30],
  });

  const missingIcon = L.icon({
    iconUrl: "https://cdn-icons-png.flaticon.com/512/463/463574.png",
    iconSize: [30, 30],
  });

  const sightingIcon = L.icon({
    iconUrl: "https://cdn-icons-png.flaticon.com/512/854/854878.png",
    iconSize: [30, 30],
  });

  // Fetch pets
  useEffect(() => {
    axios
      .get(`${API}/pets`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setPets(res.data))
      .catch((err) => console.error(err));
  }, []);

  // Fetch reports
  useEffect(() => {
    axios
      .get(`${API}/reports`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setReports(res.data))
      .catch((err) => console.error(err));
  }, []);

  return (
    <div className="h-screen w-full">
      <MapContainer center={[20, 78]} zoom={5} className="h-full w-full">
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

        {/* Pet markers */}
        {pets.map((pet) => {
          if (
            !pet.location ||
            !pet.location.coordinates ||
            pet.location.coordinates.length < 2
          ) {
            return null; // skip pets without valid location
          }

          const [lng, lat] = pet.location.coordinates;

          if (typeof lat !== "number" || typeof lng !== "number") {
            return null; // ensure numbers only
          }

          return (
            <Marker key={pet._id} position={[lat, lng]} icon={petIcon}>
              <Popup>
                <h2 className="font-bold text-lg">{pet.name}</h2>
                <p>
                  <strong>Type:</strong> {pet.type}
                </p>
                <p>
                  <strong>Age:</strong> {pet.age}
                </p>
                <hr className="my-2" />
                <p className="text-blue-600 font-semibold">👤 Owner Info</p>
                <p>
                  <strong>Username:</strong> {pet.owner?.username}
                </p>
                <p>
                  <strong>Email:</strong> {pet.owner?.email}
                </p>
              </Popup>
            </Marker>
          );
        })}

        {/* Report markers */}
        {reports.map((report) => {
          if (!report.lat || !report.lng) {
            return null; // skip invalid reports
          }

          const lat = parseFloat(report.lat);
          const lng = parseFloat(report.lng);

          if (isNaN(lat) || isNaN(lng)) {
            return null;
          }

          return (
            <Marker
              key={report._id}
              position={[lat, lng]}
              icon={report.type === "missing" ? missingIcon : sightingIcon}
            >
              <Popup>
                <h2 className="font-bold text-lg">
                  {report.type?.toUpperCase()} Report
                </h2>
                <p>{report.description}</p>
                <p>
                  <strong>Pet:</strong> {report.pet?.name}
                </p>
                <p>
                  <strong>Owner:</strong> {report.owner?.username}
                </p>
                <small>
                  {new Date(report.createdAt).toLocaleString()}
                </small>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
};

export default PetMap;
