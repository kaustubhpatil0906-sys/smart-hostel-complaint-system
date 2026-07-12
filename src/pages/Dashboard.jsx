import { useState, useEffect } from "react";
import { supabase } from "../services/supabase";
import {
  FaClipboardList,
  FaClock,
  FaCheckCircle,
  FaUserCircle,
} from "react-icons/fa";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from "recharts";
function Dashboard() {
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [complaints, setComplaints] = useState([]);
  const [editId, setEditId] = useState(null);
const [isEditing, setIsEditing] = useState(false);
const [image, setImage] = useState(null);
const [totalComplaints, setTotalComplaints] = useState(0);
const [pendingComplaints, setPendingComplaints] = useState(0);
const [resolvedComplaints, setResolvedComplaints] = useState(0);
const [userEmail, setUserEmail] = useState("");

const chartData = [
  { name: "Pending", value: pendingComplaints },
  { name: "Resolved", value: resolvedComplaints },
];

const COLORS = ["#facc15", "#22c55e"];

  const handleSubmit = async () => {
    const {
  data: { user },
} = await supabase.auth.getUser();

console.log("Current user:", user);
  let imageUrl = "";

  // Upload image if selected
  if (image) {
    const fileName = `${Date.now()}-${image.name}`;

    const { error: uploadError } = await supabase.storage
      .from("complaint-images")
      .upload(fileName, image);

    console.log("Upload Error:", uploadError);

    if (uploadError) {
      alert(uploadError.message);
      return;
    }

    const { data } = supabase.storage
      .from("complaint-images")
      .getPublicUrl(fileName);

    imageUrl = data.publicUrl;
  }

  // UPDATE COMPLAINT
  if (isEditing) {
    const updateData = {
      title,
      description,
      category,
    };

    // Update image only if a new one was uploaded
    if (imageUrl !== "") {
      updateData.image_url = imageUrl;
    }

    const { error } = await supabase
      .from("complaints")
      .update(updateData)
      .eq("id", editId);

    if (error) {
      alert(error.message);
    } else {
      alert("Complaint updated successfully!");

      setIsEditing(false);
      setEditId(null);
      setTitle("");
      setDescription("");
      setCategory("");
      setImage(null);

      fetchComplaints();
    }
  }

  // INSERT NEW COMPLAINT
  else {
    const { error } = await supabase
      .from("complaints")
      .insert([
  {
    title,
    description,
    category,
    status: "Pending",
    image_url: imageUrl,
    created_at: new Date().toISOString(),
  },
]);
    if (error) {
      alert(error.message);
    } else {
      alert("Complaint submitted successfully!");

      setTitle("");
      setDescription("");
      setCategory("");
      setImage(null);

      fetchComplaints();
    }
  }
};
  useEffect(() => {
  fetchComplaints();
  getUser();
}, []);

const fetchComplaints = async () => {
  const { data, error } = await supabase
    .from("complaints")
    .select("*");

  console.log(error);
  console.log(data);

  if (!error) {
    setComplaints(data);

    // Dashboard statistics
    setTotalComplaints(data.length);

    setPendingComplaints(
      data.filter((complaint) => complaint.status === "Pending").length
    );

    setResolvedComplaints(
      data.filter((complaint) => complaint.status === "Resolved").length
    );
  }
};

const getUser = async () => {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    setUserEmail(user.email);
  }
};

const deleteComplaint = async (id) => {
  console.log("Deleting complaint with ID:, id");
  const { error } = await supabase
    .from("complaints")
    .delete()
    .eq("id", id);

  if (error) {
    alert(error.message);
  } else {
    alert("Complaint deleted sucessfully!");
    fetchComplaints();
  }
};
const editComplaint = (complaint) => {
  setTitle(complaint.title);
  setDescription(complaint.description);
  setCategory(complaint.category);

  setEditId(complaint.id);
  setIsEditing(true);
};
const handleLogout = async () => {
  await supabase.auth.signOut();
  localStorage.removeItem("user");
  window.location.href = "/login";
};

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-blue-700 text-white flex justify-between items-center p-4">
        <h1 className="text-2xl font-bold">Smart Hostel</h1>

        <div className="flex items-center gap-3">
          <FaUserCircle size={30} />
          <span>{userEmail}</span>
          <button
  onClick={handleLogout}
  className="bg-red-600 text-white px-4 py-2 rounded"
>
  Logout
</button>
        </div>
      </nav>

      <div className="p-8">
        <h1 className="text-3xl font-bold mb-6">Student Dashboard</h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <FaClipboardList size={35} className="text-blue-600 mb-3" />
            <h2 className="text-xl font-semibold">Total Complaints</h2>
            <p className="text-3xl font-bold">{totalComplaints}</p>
          </div>
<div className="bg-white p-6 rounded-lg shadow mb-8">
  <h2 className="text-2xl font-semibold mb-4">
    Complaint Analytics
  </h2>

  <PieChart width={400} height={300}>
    <Pie
      data={chartData}
      cx="50%"
      cy="50%"
      outerRadius={100}
      dataKey="value"
      label
    >
      {chartData.map((entry, index) => (
        <Cell
          key={index}
          fill={COLORS[index % COLORS.length]}
        />
      ))}
    </Pie>

    <Tooltip />
    <Legend />
  </PieChart>
</div>
          <div className="bg-white rounded-lg shadow p-6">
            <FaClock size={35} className="text-yellow-500 mb-3" />
            <h2 className="text-xl font-semibold">Pending</h2>
            <p className="text-3xl font-bold">{pendingComplaints}</p>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <FaCheckCircle size={35} className="text-green-600 mb-3" />
            <h2 className="text-xl font-semibold">Resolved</h2>
            <p className="text-3xl font-bold">{resolvedComplaints}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-2xl font-semibold mb-4">
            Register Complaint
          </h2>

          <input
            type="text"
            placeholder="Complaint Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border p-3 rounded mb-4"
          />

          <textarea
            placeholder="Describe your complaint"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border p-3 rounded mb-4 h-32"
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full border p-3 rounded mb-4"
          >
            <option value="">Select Category</option>
            <option>Electricity</option>
            <option>Plumbing</option>
            <option>Cleaning</option>
            <option>Furniture</option>
            <option>Internet</option>
          </select>

          <input
  type="file"
  onChange={(e) => setImage(e.target.files[0])}
  className="w-full border p-3 rounded mb-4"
/>

          <button
            onClick={handleSubmit}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
          >
            {isEditing ? "Update Complaint" : "Submit Complaint"}
          </button>
          <div className="bg-white p-6 rounded-lg shadow mt-8">
  <h2 className="text-2xl font-semibold mb-4">
    My Complaints
  </h2>

<input
  type="text"
  placeholder="Search complaints..."
  value={search}
  onChange={(e) => setSearch(e.target.value)}
  className="w-full border p-3 rounded mb-4"
/>

<select
  value={filterCategory}
  onChange={(e) => setFilterCategory(e.target.value)}
  className="w-full border p-3 rounded mb-4"
>
  <option value="All">All Categories</option>
  <option value="Electricity">Electricity</option>
  <option value="Plumbing">Plumbing</option>
  <option value="Cleaning">Cleaning</option>
  <option value="Furniture">Furniture</option>
  <option value="Internet">Internet</option>
</select>

<select
  value={filterStatus}
  onChange={(e) => setFilterStatus(e.target.value)}
  className="w-full border p-3 rounded mb-4"
>
  <option value="All">All Status</option>
  <option value="Pending">Pending</option>
  <option value="Resolved">Resolved</option>
</select>

  <table className="w-full border-collapse">
    <thead>
      <tr className="bg-blue-600 text-white">
        <th className="p-3">Title</th>
        <th className="p-3">Category</th>
        <th className="p-3">Image</th>
        <th className="p-3">Status</th>
        <th className="p-3">Date</th>
        <th className="p-3">Action</th>
        
      </tr>
    </thead>

    <tbody>
      {complaints
  .filter((complaint) =>
    complaint.title.toLowerCase().includes(search.toLowerCase())
  )
  .filter(
    (complaint) =>
      filterCategory === "All" ||
      complaint.category === filterCategory
  )
  .filter(
    (complaint) =>
      filterStatus === "All" ||
      complaint.status === filterStatus
  )
  .map((complaint) => (
        <tr key={complaint.id} className="border-b">
          <td className="p-3">{complaint.title}</td>
          <td className="p-3">{complaint.category}</td>
          <td className="p-3">
  {complaint.image_url ? (
    <img
      src={complaint.image_url}
      alt="Complaint"
      className="w-20 h-20 object-cover rounded"
    />
  ) : (
    "No Image"
  )}
</td>
          <td className="p-3">{complaint.status}</td>
          <td className="p-3">
  {new Date(complaint.created_at).toLocaleDateString()}
</td>
          <td className="p-3">
  <button
    onClick={() => deleteComplaint(complaint.id)}
    className="bg-red-600 text-white px-3 py-1 rounded"
  >
    Delete
  </button>
  <button
  onClick={() => editComplaint(complaint)}
  className="bg-yellow-500 text-white px-3 py-1 rounded mr-2"
>
  Edit
</button>

</td>
        </tr>
      ))}
    </tbody>
  </table>
</div>
        </div>
      </div>
    </div>
    
  );
}

export default Dashboard;