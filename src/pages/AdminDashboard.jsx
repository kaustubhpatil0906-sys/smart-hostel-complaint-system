import { useEffect, useState } from "react";
import { supabase } from "../services/supabase";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from "recharts";

function AdminDashboard() {
  const [complaints, setComplaints] = useState([]);

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    const { data } = await supabase
      .from("complaints")
      .select("*");

    setComplaints(data);
  };
  const resolveComplaint = async (id) => {
  const { error } = await supabase
    .from("complaints")
    .update({ status: "Resolved" })
    .eq("id", id);

  if (error) {
    alert(error.message);
  } else {
    fetchComplaints();
  }
};
const chartData = [
  {
    name: "Pending",
    value: complaints.filter(
      (c) => c.status === "Pending"
    ).length,
  },
  {
    name: "Resolved",
    value: complaints.filter(
      (c) => c.status === "Resolved"
    ).length,
  },
];

  return (
  <div className="min-h-screen bg-gray-100 p-8">
    <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>
    <div className="grid grid-cols-3 gap-6 mb-8">
  <div className="bg-white p-6 rounded-lg shadow">
    <h2 className="text-xl font-bold">Total</h2>
    <p className="text-4xl">{complaints.length}</p>
  </div>

  <div className="bg-white p-6 rounded-lg shadow">
    <h2 className="text-xl font-bold">Pending</h2>
    <p className="text-4xl">
      {complaints.filter(c => c.status === "Pending").length}
    </p>
  </div>

  <div className="bg-white p-6 rounded-lg shadow">
    <h2 className="text-xl font-bold">Resolved</h2>
    <p className="text-4xl">
      {complaints.filter(c => c.status === "Resolved").length}
    </p>
  </div>
</div>
<PieChart width={400} height={300}>
  <Pie
    data={chartData}
    dataKey="value"
    nameKey="name"
    outerRadius={100}
    fill="#8884d8"
    label
  >
    <Cell fill="#f59e0b" />
    <Cell fill="#10b981" />
  </Pie>

  <Tooltip />
  <Legend />
</PieChart>

    <div className="bg-white p-6 rounded-lg shadow">
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-blue-600 text-white">
            <th className="p-3">Title</th>
            <th className="p-3">Description</th>
            <th className="p-3">Category</th>
            <th className="p-3">Status</th>
            <th className="p-3">Action</th>
          </tr>
        </thead>

        <tbody>
          {complaints.map((complaint) => (
            <tr key={complaint.id} className="border-b">
              <td className="p-3">{complaint.title}</td>
              <td className="p-3">{complaint.description}</td>
              <td className="p-3">{complaint.category}</td>
              <td className="p-3">{complaint.status}</td>
              <td className="p-3">
                <button
                  onClick={() => resolveComplaint(complaint.id)}
                  className="bg-green-600 text-white px-3 py-1 rounded"
                >
                  Resolve
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);
}
export default AdminDashboard;