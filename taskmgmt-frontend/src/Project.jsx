import axios from "axios";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

function Project() {

  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const fetchProjects = () => {
    axios
      .get("http://localhost:8080/project/search", {
        params: {
          search: searchTerm || undefined,
          status: statusFilter || undefined,
          page,
          size: 10,
        },
      })
      .then((response) => {
        setProjects(response.data.content);
        setTotalPages(response.data.totalPages);
      })
      .catch((error) => console.log(error));
  };

  useEffect(() => {
    fetchProjects();
  }, [searchTerm, statusFilter, page]);

  const handleToggleStatus = async (project) => {
    try {
      await axios.put(`http://localhost:8080/project/${project.id}`, {
        ...project,
        status: !project.status,
      });
      fetchProjects();
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:8080/project/${id}`);
      fetchProjects();
    } catch (error) {
      console.error("Error deleting project:", error);
    }
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setPage(0);
  };

  const handleStatusChange = (e) => {
    setStatusFilter(e.target.value);
    setPage(0);
  };

  const handleExportCsv = async () => {
    try {
      const response = await axios.get("http://localhost:8080/project/export", {
        params: {
          search: searchTerm || undefined,
          status: statusFilter || undefined,
        },
        responseType: "blob", 
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "projects.csv");
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error exporting CSV:", error);
    }
  };


  return (
    <div className="p-8">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-800">All Projects</h1>
        <div className="flex gap-3">
        <button onClick={handleExportCsv}
          className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100">
          Export CSV
        </button>
        <button onClick={() => navigate("project/create")}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow hover:bg-blue-700">
          Create Project
        </button>
        </div>
      </div>
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-1 gap-3">
          <input
            type="text"
            placeholder="Search projects..." value={searchTerm} onChange={handleSearchChange}
            className="w-full max-w-md rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:outline-none"
          />

          <select
            value={statusFilter} onChange={handleStatusChange}
            className="rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:outline-none"
          >
            <option value="">All Status</option>
            <option value="true">Completed</option>
            <option value="false">Pending</option>
          </select>
        </div>
      </div>
      <div className="mt-14">
        <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white shadow-sm">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left">ProjectCode</th>
                <th className="px-6 py-3 text-left">Name</th>
                <th className="px-6 py-3 text-left">Description</th>
                <th className="px-6 py-3 text-left">StartDate</th>
                <th className="px-6 py-3 text-left">EndDate</th>
                <th className="px-6 py-3 text-left">Status</th>
                <th className="px-6 py-3 text-left">Action</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((project) => (
                <tr key={project.id} onClick={() => navigate(`/projects/${project.id}/tasks`)} className="border-t border-gray-100 hover:bg-gray-50 cursor-pointer">
                  <td className="px-6 py-3">{project.projectCode}</td>
                  <td className="px-6 py-3">{project.projectName}</td>
                  <td className="px-6 py-3 max-w-[200px] truncate" title={project.description}>{project.description}</td>
                  <td className="px-6 py-3">{project.startDate ? new Date(project.startDate).toLocaleDateString("en-GB") : "-"}</td>
                  <td className="px-6 py-3">{project.endDate ? new Date(project.endDate).toLocaleDateString("en-GB") : "-"}</td>
                  <td className="px-6 py-3">{project.status ? "Completed" : "Pending"}</td>
                  <td onClick={(e) => e.stopPropagation()}>
                    <div className="flex gap-2 py-3">
                      <button
                        onClick={() => navigate(`/project/edit/${project.id}`)}
                        className="rounded-md bg-blue-50 px-3 py-1 text-xs font-medium text-blue-600 hover:bg-blue-100">
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(project.id)}
                        className="rounded-md bg-red-50 px-3 py-1 text-xs font-medium text-red-600 hover:bg-red-100">
                        Delete
                      </button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-4 flex items-center justify-center gap-3">
            <button
              disabled={page === 0}
              onClick={() => setPage((p) => p - 1)}
              className="rounded-md border border-gray-300 px-3 py-1 text-sm disabled:opacity-40"
            >
              Previous
            </button>
            <span className="text-sm text-gray-600">
              Page {page + 1} of {totalPages || 1}
            </span>
            <button
              disabled={page + 1 >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-md border border-gray-300 px-3 py-1 text-sm disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Project