import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";

function ProjectForm() {
  const navigate = useNavigate();
  const { id } = useParams(); 
  const isEditMode = Boolean(id);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(isEditMode);
  const [formData, setFormData] = useState({
    projectName: "",
    description: "",
    startDate: "",
    endDate: "",
  });

  
  useEffect(() => {
    if (!isEditMode) return;

    axios
      .get(`http://localhost:8080/project/${id}`)
      .then((response) => {
        const project = response.data;
        setFormData({
          projectName: project.projectName || "",
          description: project.description || "",
          startDate: project.startDate ? project.startDate.split("T")[0] : "",
          endDate: project.endDate ? project.endDate.split("T")[0] : "",
        });
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching project:", error);
        setLoading(false);
      });
  }, [id, isEditMode]);

  const handleChange = (e) => {
    setError("");
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async () => {
    if (formData.startDate && formData.endDate && formData.endDate <= formData.startDate) {
      setError("End date must be after start date.");
      return;
    }

    try {
      const payload = {
        ...formData,
        startDate: formData.startDate ? `${formData.startDate}T00:00:00` : null,
        endDate: formData.endDate ? `${formData.endDate}T00:00:00` : null,
      };

      if (isEditMode) {
        await axios.put(`http://localhost:8080/project/${id}/edit`, payload);
      } else {
        payload.status = false;
        await axios.post("http://localhost:8080/project", payload);
      }

      navigate(-1);

      
    } catch (error) {
      console.error(`Error ${isEditMode ? "updating" : "creating"} project:`, error);
    }
  };

  if (loading) {
    return <div className="flex py-10 items-center justify-center">Loading...</div>;
  }

  return (
    <div className="flex pt-10 items-start justify-center">
      <div className="w-full max-w-2xl rounded-lg bg-white p-6 shadow-lg">
        <h2 className="mb-6 text-2xl font-bold text-gray-800">
          {isEditMode ? "Edit Project" : "Create Project"}
        </h2>

        <div className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Project Name
            </label>
            <input
              type="text"
              name="projectName"
              value={formData.projectName}
              onChange={handleChange}
              placeholder="Enter project name"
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
              placeholder="Enter project description"
              className="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {["startDate", "endDate"].map((field) => (
              <div key={field}>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  {field === "startDate" ? "Start Date" : "End Date"}
                </label>
                <input
                  type="date"
                  name={field}
                  value={formData[field]}
                  onChange={handleChange}
                  {...(field === "endDate" && formData.startDate ? { min: formData.startDate } : {})}
                  className={`w-full rounded-md border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    field === "endDate" && error ? "border-red-400" : "border-gray-300"
                  }`}
                />
              </div>
            ))}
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
              {isEditMode ? "Save Changes" : "Create Project"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProjectForm;