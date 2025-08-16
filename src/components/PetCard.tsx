import { Link } from "react-router-dom";

type Props = {
  _id: string;
  name: string;
  breed: string;
  photoUrl: string;
  status: string;
};

export default function PetCard({ _id, name, breed, photoUrl, status }: Props) {
  return (
    <div className="bg-white shadow-md rounded-lg p-4 flex flex-col items-center">
      <img src={photoUrl} alt={name} className="h-40 w-full object-cover rounded-md" />
      <h2 className="text-lg font-semibold mt-2">{name}</h2>
      <p className="text-gray-600">{breed}</p>
      <span className={`mt-1 px-2 py-1 text-xs rounded ${status==="missing" ? "bg-red-100 text-red-600":"bg-green-100 text-green-600"}`}>
        {status}
      </span>
      <Link to={`/pets/${_id}`} className="mt-3 bg-blue-500 text-white px-3 py-1 rounded">View</Link>
    </div>
  );
}
