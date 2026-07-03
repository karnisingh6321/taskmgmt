package com.example.taskmgmt.Controller;

import java.io.IOException;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.taskmgmt.Entity.Project;
import com.example.taskmgmt.Repository.ProjectRepository;
import com.example.taskmgmt.Service.ProjectService;

import jakarta.servlet.http.HttpServletResponse;

@RestController
@RequestMapping("/project")
public class ProjectController {

    @Autowired
    private ProjectService projectService;

    @Autowired
    private ProjectRepository projectRepository;

    @PostMapping
    public Project createProject(@RequestBody Project project) {

        return projectService.createProject(project);
    }

    // @GetMapping("/all")
    // public Page<Project> getAllProjects(
    //         @RequestParam(defaultValue = "0") int page,
    //         @RequestParam(defaultValue = "10") int size) {
    //     return projectService.getAllProjects(page, size);
    //}

    @GetMapping("/{id}")
    public Optional<Project> getProjectById(@PathVariable Long id) {
        return projectService.getProjectById(id);
    }

    @DeleteMapping("/{id}")
    public void deleteProject(@PathVariable Long id) {
        projectService.deleteProject(id);
    }

    @GetMapping("/search")
    public Page<Project> searchProjects(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Boolean status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return projectService.searchProjects(search, status, page, size);
    }

    @PutMapping("/{id}/edit")
    public Project editProject(@PathVariable Long id, @RequestBody Project project) {
        project.setId(id);

        Project existingProject = projectRepository.getProjectById(id);
        project.setProjectCode(existingProject.getProjectCode());
        project.setStatus(existingProject.isStatus());

        return projectService.updateFullProject(project);
    }

    @GetMapping("/export")
    public void exportProjectsCsv(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Boolean status,
            HttpServletResponse response) throws IOException {

        response.setContentType("text/csv");
        response.setHeader("Content-Disposition", "attachment; filename=\"projects.csv\"");

        projectService.exportProjectsToCsv(search, status, response.getWriter());
    }

}
