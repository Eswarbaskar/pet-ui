import { useAuth } from "../context/AuthContext";
import PetMap from "./PetMapview";

export default function HomePage() {
  const { user } = useAuth();
  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold">Welcome {user ? user.name : "Guest"} 👋</h1>
      {user ? (
        <PetMap/>
      ) : (
        <p className="mt-3">Please login or register to start.</p>
      )}
    </div>
  );
}
