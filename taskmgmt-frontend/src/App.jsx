import './App.css'
import Navbar from './Navbar'
import Project from './Project'
import Task from './Task'
import { Route, Routes } from "react-router-dom"
import ProjectForm from './ProjectForm'
import TaskForm from './TaskForm'
import Sidebar from "./Sidebar";
import AllTasks from './AllTasks';
import Dashboard from './Dashboard';
import DocumentEditor from './DocumentEditor';

function App() {

  return (
    <div>
    <div className='fixed top-0 left-0 right-0 z-50 bg-[#152238] h-19'>
      <Navbar />
    </div>
     <div className="flex pt-[76px] h-[calc(100vh-0px)] overflow-hidden">
        <Sidebar />
     
        <div className="flex-1 overflow-y-auto">
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/project" element={<Project />} />
        <Route path="/project/project/create" element={<ProjectForm />} />
        <Route path="/projects/:projectId/tasks" element={<Task />} />
        <Route path="/tasks" element={<AllTasks />} />
        <Route path="/projects/:projectId/tasks/create" element={<TaskForm />} />
        <Route path="/projects/:projectId/tasks/edit/:taskId" element={<TaskForm />} />
        <Route path="/project/edit/:id" element={<ProjectForm />} />
        <Route path="/document/:documentId/edit" element={<DocumentEditor />} />
      </Routes>
    </div>
    </div>
    </div>
    
      

  )
}

export default App
