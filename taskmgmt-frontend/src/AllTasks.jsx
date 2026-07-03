import axios from "axios";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";


function AllTasks() {
    const navigate = useNavigate();
    const [tasks, setTasks] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [showProjectPicker, setShowProjectPicker] = useState(false);
    const [allProjects, setAllProjects] = useState([]);
    const [selectedProjectId, setSelectedProjectId] = useState("");

    const fetchTasks = () => {
        axios
            .get("http://localhost:8080/task", {
                params: {
                    search: searchTerm || undefined,
                    status: statusFilter || undefined,
                    page,
                    size: 10,
                },
            })
            .then((response) => {
                setTasks(response.data.content);
                setTotalPages(response.data.totalPages);
            })
            .catch((error) => console.log(error));
    };

    useEffect(() => {
        fetchTasks();
    }, [searchTerm, statusFilter, page]);

    const handleSearchChange = (e) => {
        setSearchTerm(e.target.value);
        setPage(0);
    };

    const handleStatusChange = (e) => {
        setStatusFilter(e.target.value);
        setPage(0);
    };

    const handleDelete = async (id) => {
        try {
            await axios.delete(`http://localhost:8080/task/${id}`);
            fetchTasks();
        } catch (error) {
            console.error("Error deleting task:", error);
        }
    };

    const handleToggleStatus = async (task) => {
        try {
            await axios.put(`http://localhost:8080/task/${task.id}`, {
                ...task,
                status: !task.status,
            });
            fetchTasks();
        } catch (error) {
            console.error("Error updating status:", error);
        }
    };

    const handleExportCsv = async () => {
        try {
            const response = await axios.get("http://localhost:8080/task/export", {
                params: {
                    search: searchTerm || undefined,
                    status: statusFilter || undefined,
                },
                responseType: "blob",
            });

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", "tasks.csv");
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error("Error exporting CSV:", error);
        }
    };

    const handleOpenProjectPicker = () => {
    setShowProjectPicker(true);

    if (allProjects.length === 0) {
    axios
      .get("http://localhost:8080/project/search", { params: { page: 0, size: 100 } })
      .then((response) => setAllProjects(response.data.content || []))
      .catch((error) => console.error("Error fetching projects:", error));
    }
    };


const handleProjectSelected = (e) => {
  const projectId = e.target.value;
  setSelectedProjectId(projectId);

  if (projectId) {
    navigate(`/projects/${projectId}/tasks/create`);
  }
};

    return (
        <div className="p-8">
            <div className="mb-4 flex items-center justify-between">
                <h1 className="text-3xl font-bold text-gray-800">All Tasks</h1>
                <div className="flex items-center gap-3">
                <button
                    onClick={handleExportCsv}
                    className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100">
                    Export CSV
                </button>
                {showProjectPicker ? (
      <select
        autoFocus
        value={selectedProjectId}
        onChange={handleProjectSelected}
        onBlur={() => setShowProjectPicker(false)}
        className="rounded-md border border-gray-300 px-4 py-2 text-sm focus:border-blue-500 focus:outline-none">
        <option value="">Select a project...</option>
        {allProjects.map((project) => (
          <option key={project.id} value={project.id}>
            {project.projectName}
          </option>
        ))}
      </select>
    ) : (
      <button
        onClick={handleOpenProjectPicker}
        className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow hover:bg-blue-700"
      >
        Create Task
      </button>
    )}
    </div>
    </div>

            <div className="mb-13 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div className="flex flex-1 gap-3">
                    <input
                        type="text"
                        placeholder="Search tasks..."
                        value={searchTerm}
                        onChange={handleSearchChange}
                        className="w-full max-w-md rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:outline-none"
                    />
                    <select
                        value={statusFilter}
                        onChange={handleStatusChange}
                        className="rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:outline-none"
                    >
                        <option value="">All Status</option>
                        <option value="true">Completed</option>
                        <option value="false">Pending</option>
                    </select>
                </div>
            </div>

            <div className="mt-4">
                <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white shadow-sm">
                    <table className="min-w-full">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left">TaskCode</th>
                                <th className="px-6 py-3 text-left">Title</th>
                                <th className="px-6 py-3 text-left">Priority</th>
                                <th className="px-6 py-3 text-left">AssignedTo</th>
                                <th className="px-6 py-3 text-left">DueDate</th>
                                <th className="px-6 py-3 text-left">Status</th>
                                <th className="px-6 py-3 text-left">Project</th>
                                <th className="px-6 py-3 text-left">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {tasks.map((task) => (
                                <tr key={task.id} className="border-t border-gray-100 hover:bg-gray-50">
                                    <td className="px-6 py-3">{task.taskCode}</td>
                                    <td className="px-6 py-3">{task.title}</td>
                                    <td className="px-6 py-3">{task.priority}</td>
                                    <td className="px-6 py-3">{task.assignedTo? task.assignedTo : "-"}</td>
                                    <td className="px-6 py-3">
                                        {task.dueDate ? new Date(task.dueDate).toLocaleDateString("en-GB") : "-"}
                                    </td>
                                    <td className="px-6 py-3">{task.status ? "Completed" : "Pending"}</td>
                                    <td className="px-6 py-3">{task.projectId?.projectName || "-"}</td>
                                    <td className="px-6 py-3">
                                        <div className="flex gap-2">
                                            {!task.status && (
                                                <button
                                                    onClick={() => handleToggleStatus(task)}
                                                    className="rounded-md bg-green-50 px-3 py-1 text-xs font-medium text-green-700 hover:bg-green-100"
                                                >
                                                    Mark Complete
                                                </button>
                                            )}
                                            <button
                                                onClick={() => navigate(`/projects/${task.projectId.id}/tasks/edit/${task.id}`)}
                                                className="rounded-md bg-blue-50 px-3 py-1 text-xs font-medium text-blue-600 hover:bg-blue-100">
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDelete(task.id)}
                                                className="rounded-md bg-red-50 px-3 py-1 text-xs font-medium text-red-600 hover:bg-red-100"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    <div className="mt-4 flex items-center justify-center gap-3 pb-4">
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
    );
}

export default AllTasks;