import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";

function TaskForm() {
  const navigate = useNavigate();
  const { projectId, taskId } = useParams();
  const isEditMode = Boolean(taskId);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(isEditMode);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    priority: "",
    assignedTo: "",
    dueDate: "",
  });

  
  useEffect(() => {
    if (!isEditMode) return;

    axios
      .get(`http://localhost:8080/task/${taskId}`)
      .then((response) => {
        const task = response.data;
        setFormData({
          title: task.title || "",
          description: task.description || "",
          priority: task.priority || "",
          assignedTo: task.assignedTo || "",
          dueDate: task.dueDate ? task.dueDate.split("T")[0] : "",
        });
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching task:", error);
        setLoading(false);
      });
  }, [taskId, isEditMode]);

  const handleChange = (e) => {
    setError("");
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async () => {
    if (!formData.title.trim()) {
      setError("Task title is required.");
      return;
    }

    try {
      const payload = {
        ...formData,
        priority: formData.priority || null,
        dueDate: formData.dueDate ? `${formData.dueDate}T00:00:00` : null,
        projectId: { id: projectId },
      };

      if (isEditMode) {
      await axios.put(`http://localhost:8080/task/${taskId}/edit`, payload);
      } else {
      payload.status = false;
      await axios.post("http://localhost:8080/task", payload);
      }

      navigate(-1);

    } catch (error) {
      console.error(`Error ${isEditMode ? "updating" : "creating"} task:`, error);
    }
  };

  if (loading) {
    return <div className="flex pt-10 items-center justify-center">Loading...</div>;
  }

  return (
    <div className="flex items-start justify-center pt-10">
      <div className="w-full max-w-2xl rounded-lg bg-white p-6 shadow-lg">
        <h2 className="mb-6 text-2xl font-bold text-gray-800">
          {isEditMode ? "Edit Task" : "Create Task"}
        </h2>

        <div className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Title
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="Enter task title"
              className="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Description
            </label>
            <textarea
              name="description"
              rows={3}
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter task description"
              className="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Priority
              </label>
              <select
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                className="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Priority</option>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Assigned To
              </label>
              <input
                type="text"
                name="assignedTo"
                value={formData.assignedTo}
                onChange={handleChange}
                placeholder="Enter assignee name"
                className="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Due Date
            </label>
            <input
              type="date"
              name="dueDate"
              value={formData.dueDate}
              onChange={handleChange}
              className="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="rounded-md border border-gray-300 px-4 py-2 hover:bg-gray-100"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              className="rounded-md bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
            >
              {isEditMode ? "Save Changes" : "Create Task"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TaskForm;