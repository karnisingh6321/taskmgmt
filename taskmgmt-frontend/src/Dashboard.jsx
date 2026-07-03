import axios from "axios";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const TABS = [
  { key: "completedProjects", label: "Completed Projects", endpoint: "project", status: "true" },
  { key: "pendingProjects", label: "Pending Projects", endpoint: "project", status: "false" },
  { key: "completedTasks", label: "Completed Tasks", endpoint: "task", status: "true" },
  { key: "pendingTasks", label: "Pending Tasks", endpoint: "task", status: "false" },
];

function Dashboard() {
  const navigate = useNavigate();

  const [counts, setCounts] = useState({
    completedProjects: 0,
    pendingProjects: 0,
    completedTasks: 0,
    pendingTasks: 0,
  });

  const [activeTab, setActiveTab] = useState("completedProjects");
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);


  useEffect(() => {
    const fetchCounts = async () => {
      try {
        const [compProj, pendProj, compTask, pendTask] = await Promise.all([
          axios.get("http://localhost:8080/project/search", { params: { status: "true", page: 0, size: 1 } }),
          axios.get("http://localhost:8080/project/search", { params: { status: "false", page: 0, size: 1 } }),
          axios.get("http://localhost:8080/task", { params: { status: "true", page: 0, size: 1 } }),
          axios.get("http://localhost:8080/task", { params: { status: "false", page: 0, size: 1 } }),
        ]);

        setCounts({
          completedProjects: compProj.data.totalElements,
          pendingProjects: pendProj.data.totalElements,
          completedTasks: compTask.data.totalElements,
          pendingTasks: pendTask.data.totalElements,
        });
      } catch (error) {
        console.error("Error fetching dashboard counts:", error);
      }
    };

    fetchCounts();
  }, []);


  useEffect(() => {
    const tab = TABS.find((t) => t.key === activeTab);
    setLoading(true);

    const url =
      tab.endpoint === "project"
        ? "http://localhost:8080/project/search"
        : "http://localhost:8080/task";

    axios
      .get(url, { params: { status: tab.status, page: 0, size: 10 } })
      .then((response) => setRows(response.data.content || []))
      .catch((error) => console.error("Error fetching table:", error))
      .finally(() => setLoading(false));
  }, [activeTab]);

  const handleDownloadPdf = async () => {
    try {
      const response = await axios.get("http://localhost:8080/dashboard/export-pdf", {
        responseType: "blob",
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "dashboard-report.pdf");
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error downloading PDF:", error);
    }
  };

  const isProjectTab = activeTab === "completedProjects" || activeTab === "pendingProjects";

  return (
    <div className="p-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
        <button
          onClick={handleDownloadPdf}
          className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
        >
          Download PDF
        </button>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Completed Projects" value={counts.completedProjects} color="green" />
        <StatCard label="Pending Projects" value={counts.pendingProjects} color="yellow" />
        <StatCard label="Completed Tasks" value={counts.completedTasks} color="blue" />
        <StatCard label="Pending Tasks" value={counts.pendingTasks} color="orange" />
      </div>


      <div className="mb-4 flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${activeTab === tab.key
                ? "bg-blue-600 text-white"
                : "bg-white text-gray-600 border border-gray-300 hover:bg-gray-50"
              }`}
          >
            {tab.label}
          </button>
        ))}
      </div>


      <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white shadow-sm">
        <table className="min-w-full">
          <thead className="bg-gray-50">
            <tr>
              {isProjectTab ? (
                <>
                  <th className="px-6 py-3 text-left">ProjectCode</th>
                  <th className="px-6 py-3 text-left">Name</th>
                  <th className="px-6 py-3 text-left">StartDate</th>
                  <th className="px-6 py-3 text-left">EndDate</th>
                  <th className="px-6 py-3 text-left">Status</th>
                </>
              ) : (
                <>
                  <th className="px-6 py-3 text-left">TaskCode</th>
                  <th className="px-6 py-3 text-left">Title</th>
                  <th className="px-6 py-3 text-left">DueDate</th>
                  <th className="px-6 py-3 text-left">Project</th>
                  <th className="px-6 py-3 text-left">Status</th>
                </>
              )}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="px-6 py-6 text-center text-sm text-gray-400">
                  Loading...
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-6 text-center text-sm text-gray-400">
                  No results found.
                </td>
              </tr>
            ) : isProjectTab ? (
              rows.map((project) => (
                <tr
                  key={project.id}
                  onClick={() => navigate(`/projects/${project.id}/tasks`)}
                  className="cursor-pointer border-t border-gray-100 hover:bg-gray-50"
                >
                  <td className="px-6 py-3">{project.projectCode}</td>
                  <td className="px-6 py-3">{project.projectName}</td>
                  <td className="px-6 py-3">
                    {project.startDate ? new Date(project.startDate).toLocaleDateString("en-GB") : "-"}
                  </td>
                  <td className="px-6 py-3">
                    {project.endDate ? new Date(project.endDate).toLocaleDateString("en-GB") : "-"}
                  </td>
                  <td className="px-6 py-3">{project.status ? "Completed" : "Pending"}</td>
                </tr>
              ))
            ) : (
              rows.map((task) => (
                <tr key={task.id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-6 py-3">{task.taskCode}</td>
                  <td className="px-6 py-3">{task.title}</td>
                  <td className="px-6 py-3">
                    {task.dueDate ? new Date(task.dueDate).toLocaleDateString("en-GB") : "-"}
                  </td>
                  <td className="px-6 py-3">{task.projectId?.projectName || "-"}</td>
                  <td className="px-6 py-3">{task.status ? "Completed" : "Pending"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatCard({ label, value, color }) {
  const colorMap = {
    green: "bg-green-50 text-green-700",
    yellow: "bg-yellow-50 text-yellow-700",
    blue: "bg-blue-50 text-blue-700",
    orange: "bg-orange-50 text-orange-700",
  };

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-gray-500">{label}</p>
      <p className={`mt-2 inline-block rounded-md px-2 py-1 text-2xl font-bold ${colorMap[color]}`}>
        {value}
      </p>
    </div>
  );
}

export default Dashboard;