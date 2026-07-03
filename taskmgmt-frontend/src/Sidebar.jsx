import { NavLink } from "react-router-dom";

function Sidebar() {
  const navItems = [
    { label: "Dashboard", path: "/", icon: "ti-layout-dashboard" },
    { label: "Projects", path: "/project", icon: "ti-folder" },
    { label: "Tasks", path: "/tasks", icon: "ti-list-check" },
  ];

  return (
    <div className="flex h-screen w-56 flex-col border-r border-gray-200 bg-white px-3 py-5">
      <div className="mb-6 flex items-center gap-2 px-2">
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-blue-50">
          <i className="ti ti-checkbox text-blue-600" />
        </div>
        <span className="text-base font-semibold text-gray-800">TaskMgmt</span>
      </div>

      <nav className="flex flex-col gap-1">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === "/"} 
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors ${
                isActive
                  ? "bg-blue-50 font-medium text-blue-600"
                  : "text-gray-600 hover:bg-gray-50"
              }`
            }
          >
            <i className={`ti ${item.icon} text-lg`} />
            {item.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

export default Sidebar;
